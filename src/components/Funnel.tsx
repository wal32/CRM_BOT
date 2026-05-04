import { useEffect, useState } from 'react';
import { fetchApi, Lead, Stage, Message } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';
import { MoreHorizontal, Plus, GripVertical, Sparkles, Loader2, Check, Coins } from 'lucide-react';
import { suggestLeadStage } from '../lib/ai';

export default function Funnel() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<Record<number, { text: string, stageName: string }>>({});
  const [isAnalysing, setIsAnalysing] = useState<Record<number, boolean>>({});

  useEffect(() => {
    Promise.all([
      fetchApi('/funnel'),
      fetchApi('/leads')
    ]).then(([stagesData, leadsData]) => {
      setStages(stagesData);
      setLeads(leadsData);
      setLoading(false);
    });
  }, []);

  const handleSuggest = async (lead: Lead) => {
    if (isAnalysing[lead.id]) return;
    
    setIsAnalysing(prev => ({ ...prev, [lead.id]: true }));
    try {
      const messages: Message[] = await fetchApi(`/messages/${lead.id}`);
      const result = await suggestLeadStage(lead, messages, stages);
      
      // Parse stage name from "StageName - Reason"
      const stageName = result.split('-')[0].trim();
      setSuggestions(prev => ({
        ...prev,
        [lead.id]: { text: result, stageName }
      }));
    } catch (error) {
      console.error("Suggestion error:", error);
    } finally {
      setIsAnalysing(prev => ({ ...prev, [lead.id]: false }));
    }
  };

  const moveLead = (leadId: number, newStatus: string) => {
    // Clear suggestion if moved
    setSuggestions(prev => {
      const { [leadId]: _, ...rest } = prev;
      return rest;
    });

    // Optimistic update
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
    fetchApi(`/leads/${leadId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus.toLowerCase() })
    }).catch(err => {
       console.error("Failed to move lead", err);
    });
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="h-full flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
      {stages.map((stage) => (
        <div key={stage.id} className="min-w-[320px] max-w-[320px] flex flex-col h-full">
          {/* Stage Header */}
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm uppercase tracking-widest text-[#16a34a]">{stage.name}</h3>
              <span className="text-[10px] bg-[#16a34a] text-white px-2 py-0.5 rounded-full font-bold">
                {leads.filter(l => l.status === stage.name.toLowerCase() || l.status === stage.id.toString()).length}
              </span>
            </div>
            <button className="text-[#8E9299] hover:text-[#16a34a]">
               <MoreHorizontal size={18} />
            </button>
          </div>

          {/* Droppable Area */}
          <div 
            className="flex-1 bg-[#E4E3E0]/30 rounded-2xl p-3 space-y-3 overflow-y-auto min-h-[500px]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const leadId = e.dataTransfer.getData('leadId');
              moveLead(Number(leadId), stage.name.toLowerCase());
            }}
          >
            {leads
              .filter(l => 
                l.status === stage.name.toLowerCase() || 
                (stage.name === "Novo Lead" && l.status === "new") ||
                l.status === stage.id.toString()
              )
              .map((lead) => (
                <motion.div
                  key={lead.id}
                  draggable
                  onDragStart={(e: any) => e.dataTransfer.setData('leadId', lead.id.toString())}
                  layoutId={lead.id.toString()}
                  className="bg-white p-4 rounded-xl shadow-sm border border-[#E4E3E0] cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E9299]">#{lead.id}</span>
                    <GripVertical size={14} className="text-[#E4E3E0] group-hover:text-[#8E9299]" />
                  </div>
                  <h4 className="font-bold text-sm mb-1">{lead.name}</h4>
                  <p className="text-xs text-[#8E9299] truncate font-mono mb-2">{lead.email || lead.phone}</p>
                  
                  <div className="flex items-center gap-1.5 mb-3">
                     <div className="flex items-center gap-1 px-2 py-0.5 bg-[#F0FDF4] text-[#16a34a] rounded-md text-[10px] font-bold ring-1 ring-[#16a34a]/20">
                        <Coins size={10} />
                        R$ {Number(lead.potential_value || 0).toLocaleString('pt-BR')}
                     </div>
                  </div>
                  
                  <AnimatePresence>
                    {suggestions[lead.id] && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-3 p-3 bg-[#16a34a]/10 rounded-xl border border-[#16a34a]/20 overflow-hidden"
                      >
                         <p className="text-[10px] text-[#16a34a] font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
                            <Sparkles size={10} /> Sugestão da IA
                         </p>
                         <p className="text-xs font-medium text-[#141414] mb-2 leading-relaxed">
                            {suggestions[lead.id].text}
                         </p>
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             moveLead(lead.id, suggestions[lead.id].stageName);
                           }}
                           className="w-full py-1.5 bg-[#16a34a] text-white text-[10px] font-bold rounded-lg hover:opacity-90 flex items-center justify-center gap-1 transition-opacity"
                         >
                            <Check size={10} /> Aceitar Mudança
                         </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-center justify-between mt-4">
                     <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#16a34a]/10 border border-[#16a34a]/20 flex items-center justify-center text-[10px] font-bold text-[#16a34a]">AI</div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSuggest(lead);
                          }}
                          disabled={isAnalysing[lead.id] || !!suggestions[lead.id]}
                          className={`p-1.5 rounded-lg transition-all ${isAnalysing[lead.id] ? 'bg-[#F5F5F4] cursor-wait' : 'bg-white hover:bg-[#F5F5F4] border border-[#E4E3E0] text-[#8E9299] hover:text-[#16a34a]'}`}
                          title="Sugerir próximo estágio"
                        >
                           {isAnalysing[lead.id] ? (
                             <Loader2 size={12} className="animate-spin" />
                           ) : (
                             <Sparkles size={12} />
                           )}
                        </button>
                     </div>
                     <span className="text-[10px] font-medium text-[#8E9299]">
                        {new Date(lead.created_at).toLocaleDateString()}
                     </span>
                  </div>
                </motion.div>
              ))}
            
            <button className="w-full py-3 border-2 border-dashed border-[#E4E3E0] rounded-xl text-[#8E9299] text-xs font-bold hover:bg-white hover:border-[#16a34a] hover:text-[#16a34a] transition-all flex items-center justify-center gap-2">
               <Plus size={14} />
               Adicionar Lead
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
