import { useState, useEffect, useRef } from 'react';
import { fetchApi, Lead, Message, Knowledge, AppSettings } from '../lib/api';
import { getAIChatResponse } from '../lib/ai';
import { 
  Send, 
  User, 
  Bot, 
  MoreVertical, 
  Phone, 
  Video, 
  Paperclip, 
  Smile,
  CheckCheck,
  Search,
  MessageCircle,
  BrainCircuit,
  Zap,
  ZapOff,
  ArrowLeft
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function Messenger() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchApi('/leads').then(setLeads);
    fetchApi('/knowledge').then(setKnowledge);
    fetchApi('/settings').then(setSettings);
  }, []);

  useEffect(() => {
    if (selectedLead) {
      fetchApi(`/messages/${selectedLead.id}`).then(setMessages);
    }
  }, [selectedLead]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const toggleAutoPilot = async () => {
    if (!settings) return;
    const newVal = settings.auto_pilot === 'true' ? 'false' : 'true';
    const newSettings = { ...settings, auto_pilot: newVal };
    setSettings(newSettings);
    await fetchApi('/settings', {
      method: 'POST',
      body: JSON.stringify({ settings: { auto_pilot: newVal } })
    });
  };

  const handleSend = async (sender: 'lead' | 'ai', msg?: string) => {
    const text = msg || inputValue;
    if (!text.trim() || !selectedLead) return;

    if (sender === 'lead') setInputValue('');

    const newMsg = { lead_id: selectedLead.id, sender, message: text, timestamp: new Date().toISOString() };
    
    // Save locally
    fetchApi('/messages', {
      method: 'POST',
      body: JSON.stringify(newMsg)
    });

    setMessages(prev => [...prev, newMsg as Message]);

    // AI logic only if sender was lead AND auto-pilot is on
    if (sender === 'lead' && settings?.auto_pilot === 'true') {
      setIsTyping(true);
      
      const systemInstruction = `
        Você é ${settings.bot_name}, assistente da empresa ${settings.company_name}.
        Seu tom de voz deve ser ${settings.bot_tone}.
        
        OBJETIVO: Qualificar o lead e responder dúvidas usando o conhecimento abaixo.
        IMPORTANTE: Você deve sempre chamar o lead pelo nome (${selectedLead.name}) para tornar o atendimento personalizado.
        ESTILO: Profissional mas adequado ao WhatsApp (parágrafos curtos, emojis ocasionais).
        
        CONHECIMENTO DA EMPRESA:
        ${knowledge.map(k => `### ${k.title}\n${k.content}${k.image_url ? `\n[IMAGEM PARA ENVIAR: ${k.image_url}]` : ''}${k.video_url ? `\n[VÍDEO PARA ENVIAR: ${k.video_url}]` : ''}`).join('\n\n')}
        
        INSTRUÇÃO DE MÍDIA: Se uma informação possuir uma [IMAGEM PARA ENVIAR] ou [VÍDEO PARA ENVIAR], e essa informação for relevante para a resposta atual, você DEVE incluir a URL da mídia no final da sua resposta em uma linha separada, formatada como Markdown: ![mídia](URL)
        
        DADOS DO LEAD ATUAL:
        Nome: ${selectedLead.name}
        Empresa: ${selectedLead.company || 'Não informada'}
      `;

      const history = messages.map(m => ({
        role: m.sender === 'ai' ? 'model' : 'user',
        parts: [{ text: m.message }]
      }));
      history.push({ role: 'user', parts: [{ text }] });

      const aiResponse = await getAIChatResponse(history, systemInstruction);
      
      setIsTyping(false);
      handleSend('ai', aiResponse);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (l.email && l.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex bg-white rounded-3xl border border-[#E4E3E0] shadow-sm overflow-hidden h-full max-h-[calc(100vh-140px)] relative">
      {/* Sidebar - Contacts */}
      <div className={cn(
        "w-full lg:w-80 border-r border-[#E4E3E0] flex flex-col bg-[#F5F5F4]/30 transition-all duration-300",
        selectedLead ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-4 border-b border-[#E4E3E0] space-y-4">
           <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <MessageCircle size={20} />
                Conversas
              </h3>
              <button 
                onClick={toggleAutoPilot}
                className={cn(
                  "p-1.5 rounded-lg transition-colors flex items-center gap-2",
                  settings?.auto_pilot === 'true' ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-500"
                )}
                title={settings?.auto_pilot === 'true' ? "IA respondendo (Piloto Automático)" : "IA desligada"}
              >
                {settings?.auto_pilot === 'true' ? <Zap size={16} /> : <ZapOff size={16} />}
              </button>
           </div>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E9299]" size={16} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar contatos..."
                className="w-full pl-10 pr-4 py-2 bg-white rounded-xl text-sm border-none focus:ring-1 focus:ring-[#16a34a]"
              />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#E4E3E0]/50">
           {filteredLeads.map((lead) => (
             <button
               key={lead.id}
               onClick={() => setSelectedLead(lead)}
               className={cn(
                 "w-full p-4 flex items-center gap-3 transition-colors",
                 selectedLead?.id === lead.id ? "bg-white" : "hover:bg-white/50"
               )}
             >
                <div className="w-12 h-12 rounded-full bg-[#141414] text-white flex items-center justify-center font-bold text-sm shrink-0">
                   {lead.name.charAt(0)}
                </div>
                <div className="flex-1 text-left overflow-hidden">
                   <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-sm truncate">{lead.name}</span>
                      <span className="text-[10px] text-[#8E9299]">10:45 AM</span>
                   </div>
                   <p className="text-xs text-[#8E9299] truncate font-medium">Visualizar histórico de mensagens...</p>
                </div>
             </button>
           ))}
        </div>
      </div>

      <div className={cn(
        "flex-1 flex flex-col bg-[#F5F5F4]/20 transition-all duration-300",
        selectedLead ? "flex" : "hidden lg:flex"
      )}>
         {selectedLead ? (
           <>
             {/* Chat Header */}
             <div className="px-6 py-3 border-b border-[#E4E3E0] bg-white flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                   <button 
                     onClick={() => setSelectedLead(null)}
                     className="p-2 -ml-2 text-[#8E9299] lg:hidden"
                   >
                      <ArrowLeft size={20} />
                   </button>
                   <div className="w-10 h-10 rounded-full bg-[#141414] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {selectedLead.name.charAt(0)}
                   </div>
                   <div>
                      <h4 className="font-bold text-sm leading-none">{selectedLead.name}</h4>
                      <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest mt-1 italic">WhatsApp Business</p>
                   </div>
                </div>
                <div className="flex items-center gap-4 text-[#8E9299]">
                   <button className="p-2 hover:bg-[#F5F5F4] rounded-lg transition-colors"><Video size={20} /></button>
                   <button className="p-2 hover:bg-[#F5F5F4] rounded-lg transition-colors"><Phone size={20} /></button>
                   <div className="w-px h-6 bg-[#E4E3E0] mx-1"></div>
                   <button className="p-2 hover:bg-[#F5F5F4] rounded-lg transition-colors"><MoreVertical size={20} /></button>
                </div>
             </div>

             {/* Messages */}
             <div 
               ref={scrollRef}
               className="flex-1 p-6 space-y-4 overflow-y-auto bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed"
             >
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: m.sender === 'lead' ? -10 : 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "flex",
                      m.sender === 'lead' ? "justify-start" : "justify-end"
                    )}
                  >
                    <div className={cn(
                      "max-w-[70%] p-3 rounded-2xl shadow-sm text-sm relative transition-all",
                      m.sender === 'lead' 
                        ? "bg-white text-[#141414] rounded-tl-none border border-[#E4E3E0]" 
                        : "bg-[#16a34a] text-white rounded-tr-none"
                    )}>
                       <div className="prose prose-sm prose-invert">
                          <ReactMarkdown>{m.message}</ReactMarkdown>
                       </div>
                       <div className={cn(
                         "text-[9px] mt-1 flex justify-end gap-1 font-medium",
                         m.sender === 'lead' ? "text-[#8E9299]" : "text-[#8E9299]"
                       )}>
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {m.sender === 'ai' && <CheckCheck size={12} className="text-blue-400" />}
                       </div>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                     <div className="bg-white px-4 py-3 rounded-2xl border border-[#E4E3E0] shadow-sm flex gap-1 items-center">
                        <div className="w-1.5 h-1.5 bg-[#141414] rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-[#141414] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-[#141414] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        <span className="text-xs text-[#8E9299] ml-2 font-medium">IA está processando...</span>
                     </div>
                  </div>
                )}
             </div>

             {/* Input */}
             <div className="p-4 bg-white border-t border-[#E4E3E0]">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend('lead');
                  }}
                  className="flex items-center gap-3 bg-[#F5F5F4] p-1.5 rounded-2xl border border-transparent focus-within:border-[#16a34a] transition-all"
                >
                   <button type="button" className="p-2 text-[#8E9299] hover:text-[#16a34a]"><Smile size={22} /></button>
                   <button type="button" className="p-2 text-[#8E9299] hover:text-[#16a34a]"><Paperclip size={22} /></button>
                   <input 
                     value={inputValue}
                     onChange={(e) => setInputValue(e.target.value)}
                     placeholder="Simular mensagem do Lead via WhatsApp..."
                     className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 px-2 font-medium"
                   />
                   <button 
                     type="submit"
                     disabled={!inputValue.trim()}
                     className="p-3 bg-[#16a34a] text-white rounded-xl hover:opacity-90 active:scale-95 disabled:opacity-50 transition-all shadow-lg"
                   >
                      <Send size={20} />
                   </button>
                </form>
                <p className="text-[10px] text-center text-[#8E9299] mt-3 uppercase tracking-widest font-bold flex items-center justify-center gap-2">
                   <BrainCircuit size={12} /> 
                   {settings?.auto_pilot === 'true' 
                    ? `IAnexus: Piloto Automático Ativo (${settings.bot_name})` 
                    : "Intervenção Manual Necessária"}
                </p>
             </div>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center text-[#8E9299] space-y-6">
              <div className="w-24 h-24 bg-[#E4E3E0] rounded-full flex items-center justify-center">
                 <MessageCircle size={48} />
              </div>
              <div className="text-center">
                 <h4 className="font-bold text-xl text-[#141414] mb-2 tracking-tight italic serif">Selecione uma conversa</h4>
                 <p className="text-sm max-w-xs mx-auto">
                    Escolha um lead na barra lateral para simular a interação do WhatsApp Business e testar o Chatbot IA.
                 </p>
              </div>
           </div>
         )}
      </div>
    </div>
  );
}

