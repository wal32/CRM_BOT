import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import multer from "multer";
import csv from "csv-parser";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Database Initialization
  const db = new Database("crm.db");
  db.pragma("journal_mode = WAL");

  // Create Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      company TEXT,
      address TEXT,
      potential_value REAL DEFAULT 0,
      status TEXT DEFAULT 'new',
      source TEXT DEFAULT 'manual',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS funnel_stages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lead_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      type TEXT, -- 'video_link', 'social_link', 'document'
      title TEXT,
      url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(lead_id) REFERENCES leads(id)
    );

    CREATE TABLE IF NOT EXISTS ai_knowledge (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT,
      video_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      sender TEXT, -- 'lead' or 'ai'
      message TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(lead_id) REFERENCES leads(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // Migration: Add address to leads if it doesn't exist
  try {
    const tableInfo = db.prepare("PRAGMA table_info(leads)").all() as any[];
    const hasAddress = tableInfo.some(col => col.name === 'address');
    if (!hasAddress) {
      db.prepare("ALTER TABLE leads ADD COLUMN address TEXT").run();
    }
  } catch (e) {
    console.error("Migration error (leads address):", e);
  }

  // Migration: Add potential_value to leads if it doesn't exist
  try {
    const tableInfo = db.prepare("PRAGMA table_info(leads)").all() as any[];
    const hasValue = tableInfo.some(col => col.name === 'potential_value');
    if (!hasValue) {
      db.prepare("ALTER TABLE leads ADD COLUMN potential_value REAL DEFAULT 0").run();
    }
  } catch (e) {
    console.error("Migration error (leads potential_value):", e);
  }

  // Migration: Add image_url and video_url to ai_knowledge if they don't exist
  try {
    const tableInfo = db.prepare("PRAGMA table_info(ai_knowledge)").all() as any[];
    const hasImageUrl = tableInfo.some(col => col.name === 'image_url');
    const hasVideoUrl = tableInfo.some(col => col.name === 'video_url');
    
    if (!hasImageUrl) {
      db.prepare("ALTER TABLE ai_knowledge ADD COLUMN image_url TEXT").run();
    }
    if (!hasVideoUrl) {
      db.prepare("ALTER TABLE ai_knowledge ADD COLUMN video_url TEXT").run();
    }
  } catch (e) {
    console.error("Migration error:", e);
  }

  // Initial settings
  const settingsCount = db.prepare("SELECT count(*) as count FROM settings").get() as { count: number };
  if (settingsCount.count === 0) {
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("bot_name", "NexusAI");
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("company_name", "Minha Empresa");
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("bot_tone", "amigável");
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("auto_pilot", "true");
  }

  // Initial funnel stages
  const stagesCount = db.prepare("SELECT count(*) as count FROM funnel_stages").get() as { count: number };
  if (stagesCount.count === 0) {
    const insertStage = db.prepare("INSERT INTO funnel_stages (name, sort_order) VALUES (?, ?)");
    insertStage.run("Novo Lead", 1);
    insertStage.run("Qualificação", 2);
    insertStage.run("Proposta", 3);
    insertStage.run("Negociação", 4);
    insertStage.run("Fechado", 5);
  }

  app.use(express.json());

  // --- API Routes ---

  // Leads
  app.get("/api/leads", (req, res) => {
    const leads = db.prepare("SELECT * FROM leads ORDER BY created_at DESC").all();
    res.json(leads);
  });

  app.post("/api/leads", (req, res) => {
    const { name, email, phone, company, address, potential_value, status, source } = req.body;
    const info = db.prepare("INSERT INTO leads (name, email, phone, company, address, potential_value, status, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(name, email, phone, company, address || null, potential_value || 0, status || 'novo lead', source || 'manual');
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/leads/:id", (req, res) => {
    const { id } = req.params;
    const { status, name, email, phone, company, address, potential_value } = req.body;
    
    if (status && !name) {
      db.prepare("UPDATE leads SET status = ? WHERE id = ?").run(status, id);
    } else {
      db.prepare("UPDATE leads SET name = ?, email = ?, phone = ?, company = ?, address = ?, potential_value = ? WHERE id = ?")
        .run(name, email, phone, company, address, potential_value || 0, id);
    }
    res.json({ success: true });
  });

  app.delete("/api/leads/:id", (req, res) => {
    db.prepare("DELETE FROM leads WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Funnel
  app.get("/api/funnel", (req, res) => {
    const stages = db.prepare("SELECT * FROM funnel_stages ORDER BY sort_order").all();
    res.json(stages);
  });

  // AI Knowledge
  app.get("/api/knowledge", (req, res) => {
    const knowledge = db.prepare("SELECT * FROM ai_knowledge ORDER BY created_at DESC").all();
    res.json(knowledge);
  });

  app.post("/api/knowledge", (req, res) => {
    try {
      const { title, content, image_url, video_url } = req.body;
      const finalTitle = title || (content.substring(0, 30) + "...");
      const info = db.prepare("INSERT INTO ai_knowledge (title, content, image_url, video_url) VALUES (?, ?, ?, ?)")
        .run(finalTitle, content, image_url || null, video_url || null);
      res.json({ id: Number(info.lastInsertRowid), title: finalTitle });
    } catch (error) {
      console.error("Knowledge Save Error:", error);
      res.status(500).json({ error: "Failed to save knowledge" });
    }
  });

  app.delete("/api/knowledge/:id", (req, res) => {
    db.prepare("DELETE FROM ai_knowledge WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Chat History
  app.get("/api/messages/:leadId", (req, res) => {
    const messages = db.prepare("SELECT * FROM messages WHERE lead_id = ? ORDER BY timestamp ASC").all(req.params.leadId);
    res.json(messages);
  });

  app.post("/api/messages", (req, res) => {
    const { lead_id, leadId, sender, message } = req.body;
    const finalLeadId = lead_id || leadId;
    
    if (!finalLeadId) {
      return res.status(400).json({ error: "Missing lead_id" });
    }

    try {
      db.prepare("INSERT INTO messages (lead_id, sender, message) VALUES (?, ?, ?)")
        .run(finalLeadId, sender, message);
      res.json({ success: true });
    } catch (error) {
      console.error("Error saving message:", error);
      res.status(500).json({ error: "Failed to save message" });
    }
  });

  // Settings
  app.get("/api/settings", (req, res) => {
    try {
      const settings = db.prepare("SELECT * FROM settings").all() as { key: string, value: string }[];
      const settingsObj = settings.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {});
      res.json(settingsObj);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", (req, res) => {
    const { settings } = req.body;
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: "Invalid settings data" });
    }

    try {
      const update = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
      const transaction = db.transaction((data) => {
        for (const [key, value] of Object.entries(data)) {
          update.run(key, String(value));
        }
      });
      transaction(settings);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Lead Resources (Videos, Links)
  app.get("/api/leads/:id/resources", (req, res) => {
    const resources = db.prepare("SELECT * FROM lead_resources WHERE lead_id = ? ORDER BY created_at DESC").all(req.params.id);
    res.json(resources);
  });

  app.post("/api/leads/:id/resources", (req, res) => {
    const { type, title, url } = req.body;
    const info = db.prepare("INSERT INTO lead_resources (lead_id, type, title, url) VALUES (?, ?, ?, ?)")
      .run(req.params.id, type, title, url);
    res.json({ id: Number(info.lastInsertRowid) });
  });

  app.delete("/api/resources/:id", (req, res) => {
    db.prepare("DELETE FROM lead_resources WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // File Upload (CSV)
  const upload = multer({ dest: "uploads/" });
  
  app.post("/api/upload-image", upload.single("image"), (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    // In a real app, you'd move this to a public folder or cloud storage.
    // For this env, we'll just return the path relative to the server if we had static serving.
    // Since we serve via express.static('dist'), we should ideally put it in dist/uploads or similar.
    // But for simplicity in this demo, let's just mock the public URL.
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Serve uploads
  app.use("/uploads", express.static("uploads"));

  app.post("/api/upload-leads", upload.single("csv"), (req: any, res) => {
    if (!req.file) return res.status(400).send("No file uploaded.");

    const results: any[] = [];
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => {
        const insert = db.prepare("INSERT INTO leads (name, email, phone, company, address, potential_value, status, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        const transaction = db.transaction((leads) => {
          for (const lead of leads) {
            insert.run(
              lead.name || lead.Nome || "Unknown",
              lead.email || lead.Email || "",
              lead.phone || lead.Telefone || "",
              lead.company || lead.Empresa || "",
              lead.address || lead.Endereco || lead.Endereço || "",
              lead.potential_value || lead.Valor || lead.Valor_Potencial || 0,
              "novo lead",
              "csv_import"
            );
          }
        });
        transaction(results);
        fs.unlinkSync(req.file!.path);
        res.json({ imported: results.length });
      });
  });

  // --- Vite Setup ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
