import { useState, useEffect } from 'react';
import { X, Video, Share2, Plus, Trash2, Link as LinkIcon, Loader2, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchApi, Resource } from '../lib/api';

interface LeadResourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: number;
  leadName: string;
}

export default function LeadResourcesModal({ isOpen, onClose, leadId, leadName }: LeadResourcesModalProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    url: '',
    type: 'video_link' as const
  });

  useEffect(() => {
    if (isOpen && leadId) {
      setLoading(true);
      fetchApi(`/leads/${leadId}/resources`).then(data => {
        setResources(data);
        setLoading(false);
      });
    }
  }, [isOpen, leadId]);

  const handleAdd = async () => {
    if (!newResource.title || !newResource.url) return;
    setLoading(true);
    const resp = await fetchApi(`/leads/${leadId}/resources`, {
      method: 'POST',
      body: JSON.stringify(newResource)
    });
    setResources([{ ...newResource, id: resp.id, lead_id: leadId, created_at: new Date().toISOString() } as Resource, ...resources]);
    setNewResource({ title: '', url: '', type: 'video_link' });
    setIsAdding(false);
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    await fetchApi(`/resources/${id}`, { method: 'DELETE' });
    setResources(prev => prev.filter(r => r.id !== id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141414]/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-white w-full max-w-2xl h-[80vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#E4E3E0]"
          >
             {/* Header */}
             <div className="p-6 border-b border-[#E4E3E0] flex justify-between items-center bg-[#F5F5F4]/30 shrink-0">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-[#16a34a] text-white flex items-center justify-center">
                      <Play size={20} />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold italic serif tracking-tight">Recursos & Mídias</h3>
                      <p className="text-[10px] font-bold text-[#8E9299] uppercase tracking-widest leading-none mt-1">Lead: {leadName}</p>
                   </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-[#8E9299] hover:text-[#16a34a]">
                   <X size={20} />
                </button>
             </div>

             {/* Content */}
             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex justify-between items-center">
                   <h4 className="text-sm font-bold uppercase tracking-widest text-[#8E9299]">Anexos Vinculados</h4>
                   <button 
                     onClick={() => setIsAdding(!isAdding)}
                     className="bg-[#16a34a] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:opacity-90"
                   >
                      {isAdding ? 'Cancelar' : <><Plus size={14} /> Novo Recurso</>}
                   </button>
                </div>

                {isAdding && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-[#F5F5F4] rounded-2xl space-y-4 border-2 border-[#16a34a]/10"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block">Título</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2.5 rounded-xl border-none focus:ring-2 focus:ring-[#16a34a]"
                            value={newResource.title}
                            onChange={e => setNewResource({...newResource, title: e.target.value})}
                            placeholder="Ex: Demo do Produto"
                          />
                       </div>
                       <div>
                          <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block">Tipo</label>
                          <select 
                            className="w-full px-4 py-2.5 rounded-xl border-none focus:ring-2 focus:ring-[#16a34a]"
                            value={newResource.type}
                            onChange={e => setNewResource({...newResource, type: e.target.value as any})}
                          >
                             <option value="video_link">Vídeo (YouTube/Vimeo)</option>
                             <option value="social_link">Rede Social (LinkedIn/IG)</option>
                             <option value="document">Link de Documento</option>
                          </select>
                       </div>
                    </div>
                    <div>
                       <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block">URL do Link</label>
                       <div className="flex gap-2">
                          <input 
                            type="url" 
                            className="flex-1 px-4 py-2.5 rounded-xl border-none focus:ring-2 focus:ring-[#16a34a]"
                            value={newResource.url}
                            onChange={e => setNewResource({...newResource, url: e.target.value})}
                            placeholder="https://..."
                          />
                          <button 
                            onClick={handleAdd}
                            className="bg-[#16a34a] text-white px-6 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all"
                          >
                             Anexar
                          </button>
                       </div>
                    </div>
                  </motion.div>
                )}

                <div className="space-y-3">
                   {resources.map((res) => (
                     <div key={res.id} className="flex items-center justify-between p-4 bg-white border border-[#E4E3E0] rounded-2xl hover:border-[#16a34a] transition-colors group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-xl bg-[#F5F5F4] flex items-center justify-center text-[#16a34a]">
                              {res.type === 'video_link' && <Video size={20} />}
                              {res.type === 'social_link' && <Share2 size={20} />}
                              {res.type === 'document' && <LinkIcon size={20} />}
                           </div>
                           <div>
                              <p className="font-bold text-sm tracking-tight">{res.title}</p>
                              <a 
                                href={res.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:underline font-mono truncate max-w-xs block"
                              >
                                {res.url}
                              </a>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleDelete(res.id)}
                          className="p-2 text-[#E4E3E0] hover:text-red-500 transition-colors"
                        >
                           <Trash2 size={18} />
                        </button>
                     </div>
                   ))}

                   {loading && resources.length === 0 && (
                      <div className="py-12 flex justify-center">
                         <Loader2 className="animate-spin text-[#8E9299]" size={32} />
                      </div>
                   )}

                   {!loading && resources.length === 0 && !isAdding && (
                      <div className="py-12 text-center text-[#8E9299]">
                         <Play size={40} className="mx-auto mb-4 opacity-20" />
                         <p className="font-medium text-sm">Nenhum vídeo ou link anexado ainda.</p>
                      </div>
                   )}
                </div>
             </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
