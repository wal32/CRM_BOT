export async function fetchApi(path: string, options?: RequestInit) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!response.ok) throw new Error("API call failed");
  return response.json();
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  address?: string;
  potential_value?: number;
  status: string;
  source: string;
  created_at: string;
}

export interface Stage {
  id: number;
  name: string;
  sort_order: number;
}

export interface Knowledge {
  id: number;
  title: string;
  content: string;
  image_url?: string;
  video_url?: string;
  created_at: string;
}

export interface Message {
  id: number;
  lead_id: number;
  sender: 'lead' | 'ai';
  message: string;
  timestamp: string;
}

export interface Resource {
  id: number;
  lead_id: number;
  type: 'video_link' | 'social_link' | 'document';
  title: string;
  url: string;
  created_at: string;
}

export interface AppSettings {
  bot_name: string;
  company_name: string;
  bot_tone: string;
  auto_pilot: string;
}
