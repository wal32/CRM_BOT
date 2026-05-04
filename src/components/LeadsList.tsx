import { useEffect, useState, useRef } from 'react';
import { fetchApi, Lead } from '../lib/api';
import { cn } from '../lib/utils';
import { 
  Users,
  Download, 
  Upload, 
  MoreVertical, 
  Mail, 
  Phone, 
  Building2, 
  ExternalLink,
  Trash2,
  FileText,
  Play,
  MapPin,
  Coins
} from 'lucide-react';
import { motion } from 'motion/react';
import LeadResourcesModal from './LeadResourcesModal';

export default function LeadsList() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeadForResources, setSelectedLeadForResources] = useState<Lead | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadLeads = () => {
    fetchApi('/leads').then(data => {
      setLeads(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('csv', file);

    try {
      const resp = await fetch('/api/upload-leads', {
        method: 'POST',
        body: formData,
      });
      const data = await resp.json();
      alert(`${data.imported} leads importados com sucesso!`);
      loadLeads();
    } catch (err) {
      console.error(err);
      alert("Erro ao importar CSV.");
    }
  };

  const deleteLead = async (id: number) => {
     if (!confirm("Tem certeza que deseja excluir este lead?")) return;
     await fetchApi(`/leads/${id}`, { method: 'DELETE' });
     loadLeads();
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E4E3E0] shadow-sm overflow-hidden flex flex-col h-full">
      {/* Table Actions */}
      <div className="p-6 border-b border-[#E4E3E0] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-xl italic serif tracking-tight">Base de Clientes</h3>
          <p className="text-sm text-[#8E9299]">Gerencie todos os seus potenciais clientes em um só lugar.</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".csv"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 border border-[#E4E3E0] rounded-xl text-sm font-bold hover:bg-[#F5F5F4] transition-colors"
          >
            <Upload size={16} />
            Importar CSV
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-[#E4E3E0] rounded-xl text-sm font-bold hover:bg-[#F5F5F4] transition-colors">
            <Download size={16} />
            Exportar
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[800px] lg:min-w-0">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F5F5F4] sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Nome</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Empresa</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Contato</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Localização</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Valor Potencial</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Status</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Data</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E3E0]">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-[#F5F5F4]/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#141414] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {lead.name.charAt(0)}
                    </div>
                    <span className="font-bold text-sm">{lead.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-[#8E9299]">
                    <Building2 size={14} />
                    <span className="text-sm font-medium">{lead.company || '-'}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#141414]">
                      <Mail size={12} className="text-[#8E9299]" />
                      {lead.email || '-'}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#141414]">
                      <Phone size={12} className="text-[#8E9299]" />
                      {lead.phone || '-'}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-[#8E9299]">
                    <MapPin size={14} />
                    <span className="text-sm font-medium truncate max-w-[150px]">{lead.address || '-'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F0FDF4] rounded-full text-[#16a34a] font-bold text-xs ring-1 ring-inset ring-[#16a34a]/20">
                    <Coins size={12} />
                    R$ {Number(lead.potential_value || 0).toLocaleString('pt-BR')}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E4E3E0] uppercase">
                    {lead.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-[#8E9299]">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                       onClick={() => setSelectedLeadForResources(lead)}
                       className="p-2 hover:bg-white rounded-lg text-[#8E9299] hover:text-[#141414]"
                       title="Víncular Vídeos/Links"
                    >
                      <Play size={16} />
                    </button>
                    <button className="p-2 hover:bg-white rounded-lg text-[#8E9299] hover:text-[#141414]">
                      <ExternalLink size={16} />
                    </button>
                    <button className="p-2 hover:bg-white rounded-lg text-[#8E9299] hover:text-[#141414]">
                      <FileText size={16} />
                    </button>
                    <button 
                      onClick={() => deleteLead(lead.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-[#8E9299] hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && (
           <div className="py-24 text-center">
              <div className="w-16 h-16 bg-[#F5F5F4] rounded-full flex items-center justify-center mx-auto mb-4">
                 <Users className="text-[#8E9299]" />
              </div>
              <p className="text-[#8E9299] font-medium">Nenhum lead encontrado.</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 text-[#141414] text-sm font-bold hover:underline"
              >
                Importe seu primeiro CSV
              </button>
           </div>
        )}
      </div>
    </div>

      <LeadResourcesModal 
        isOpen={!!selectedLeadForResources}
        onClose={() => setSelectedLeadForResources(null)}
        leadId={selectedLeadForResources?.id || 0}
        leadName={selectedLeadForResources?.name || ''}
      />
    </div>
  );
}
