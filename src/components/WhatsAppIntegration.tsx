import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  MessageSquare, 
  Smartphone, 
  CheckCircle2, 
  Loader2, 
  RefreshCw,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';

export default function WhatsAppIntegration() {
  const [status, setStatus] = useState<'idle' | 'generating' | 'qr_ready' | 'connecting' | 'connected'>('idle');
  const [qrValue, setQrValue] = useState('');

  const generateQR = () => {
    setStatus('generating');
    // Simula a geração do QR Code vindo de uma API de integração (ex: Baileys ou API oficial)
    setTimeout(() => {
      setQrValue('nexus-crm-auth-' + Math.random().toString(36).substring(7));
      setStatus('qr_ready');
    }, 1500);
  };

  // Simula o pareamento automático após alguns segundos se o QR estiver visível
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (status === 'qr_ready') {
      timeout = setTimeout(() => {
        setStatus('connecting');
        setTimeout(() => {
           setStatus('connected');
        }, 3000);
      }, 8000);
    }
    return () => clearTimeout(timeout);
  }, [status]);

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <div className="bg-white rounded-3xl border border-[#E4E3E0] shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Instruções */}
          <div className="p-8 border-b md:border-b-0 md:border-r border-[#E4E3E0]">
            <div className="flex items-center gap-3 mb-6">
               <div className="p-2 bg-green-50 rounded-lg">
                  <MessageSquare className="text-green-600" size={24} />
               </div>
               <h3 className="text-2xl font-bold tracking-tight italic serif">Conectar WhatsApp</h3>
            </div>
            
            <div className="space-y-6">
              <p className="text-[#8E9299] text-sm leading-relaxed">
                Conecte sua conta do WhatsApp Business para permitir que a IANexus assuma conversas, qualifique leads e agende reuniões automaticamente.
              </p>

              <div className="space-y-4">
                {[
                  "Abra o WhatsApp no seu celular",
                  "Toque em Menu ou Configurações e selecione Aparelhos Conectados",
                  "Toque em Conectar um Aparelho",
                  "Aponte sua câmera para esta tela para ler o QR Code"
                ].map((step, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <span className="w-6 h-6 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-[#16a34a]">{step}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
                <ShieldCheck className="text-blue-600 shrink-0" size={20} />
                <p className="text-[11px] text-blue-800 leading-relaxed">
                  <strong>Privacidade e Segurança:</strong> O NexusAI CRM utiliza criptografia de ponta a ponta. Não armazenamos seus arquivos de mídia de forma permanente, apenas os metadados necessários para o CRM.
                </p>
              </div>
            </div>
          </div>

          {/* QR Code Area */}
          <div className="p-8 flex flex-col items-center justify-center bg-[#F5F5F4]/30 min-h-[400px]">
             {status === 'idle' && (
               <div className="text-center space-y-6">
                  <div className="w-20 h-20 bg-white border border-[#E4E3E0] rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                     <Smartphone className="text-[#8E9299]" size={32} />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-2">Pronto para começar?</h4>
                    <p className="text-sm text-[#8E9299] max-w-xs">Clique no botão abaixo para gerar um token de autenticação seguro.</p>
                  </div>
                  <button 
                    onClick={generateQR}
                    className="bg-[#16a34a] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform mx-auto"
                  >
                    Gerar QR Code
                  </button>
               </div>
             )}

             {status === 'generating' && (
                <div className="text-center space-y-4">
                   <Loader2 className="animate-spin text-[#16a34a] mx-auto" size={40} />
                   <p className="text-sm font-bold uppercase tracking-widest text-[#8E9299]">Gerando Sessão Segura...</p>
                </div>
             )}

             {status === 'qr_ready' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-8 rounded-3xl shadow-xl border border-[#E4E3E0] relative"
                >
                   <QRCodeSVG value={qrValue} size={220} level="H" includeMargin />
                   <div className="absolute inset-x-0 -bottom-10 text-center">
                      <p className="text-[10px] font-bold text-[#8E9299] uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                        <RefreshCw size={10} className="animate-spin" /> Atualiza em 54s
                      </p>
                   </div>
                </motion.div>
             )}

             {status === 'connecting' && (
                <div className="text-center space-y-6">
                   <div className="relative mx-auto w-24 h-24">
                      <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
                      <div className="relative w-24 h-24 bg-white border-2 border-green-500 rounded-full flex items-center justify-center shadow-lg">
                        <CheckCircle2 className="text-green-500" size={48} />
                      </div>
                   </div>
                   <div>
                     <h4 className="font-bold text-lg mb-1 italic serif">Dispositivo Detectado!</h4>
                     <p className="text-sm text-[#8E9299]">Sincronizando suas mensagens e contatos...</p>
                   </div>
                </div>
             )}

             {status === 'connected' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center space-y-6 bg-white p-8 rounded-3xl border border-green-100 shadow-sm"
                >
                   <div className="p-4 bg-green-500 text-white rounded-full w-20 h-20 flex items-center justify-center mx-auto shadow-lg shadow-green-200">
                      <Zap size={40} />
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-2xl font-bold tracking-tight">Conectado com Sucesso</h4>
                      <p className="text-sm text-green-600 font-bold uppercase tracking-widest">WhatsApp Business v2.4.3</p>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="p-3 bg-[#F5F5F4] rounded-xl flex items-center gap-3">
                         <div className="w-2 h-2 rounded-full bg-green-500"></div>
                         <span className="text-[10px] font-bold uppercase tracking-tight">Chatbot Ativo</span>
                      </div>
                      <div className="p-3 bg-[#F5F5F4] rounded-xl flex items-center gap-3">
                         <div className="w-2 h-2 rounded-full bg-green-500"></div>
                         <span className="text-[10px] font-bold uppercase tracking-tight">IAnexus Syncing</span>
                      </div>
                   </div>

                   <button 
                     onClick={() => setStatus('idle')}
                     className="text-xs font-bold text-red-500 hover:underline pt-4"
                   >
                     Desconectar este aparelho
                   </button>
                </motion.div>
             )}
          </div>
        </div>
      </div>

      {/* Security Flags */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { title: "Sessão Multi-Device", desc: "Use no CRM sem precisar manter seu celular online o tempo todo.", icon: Smartphone },
           { title: "Segurança Bancária", desc: "Seus dados de clientes são protegidos com redundância AES-256.", icon: ShieldCheck },
           { title: "Resposta Instantânea", desc: "Reduza o tempo de espera de 2 horas para 2 segundos com IA.", icon: Zap },
         ].map((item, i) => (
           <div key={i} className="flex gap-4 p-4">
              <div className="w-12 h-12 bg-white rounded-xl border border-[#E4E3E0] flex items-center justify-center shrink-0">
                 <item.icon className="text-[#16a34a]" size={20} />
              </div>
              <div>
                 <h5 className="font-bold text-sm tracking-tight mb-1">{item.title}</h5>
                 <p className="text-xs text-[#8E9299] leading-relaxed">{item.desc}</p>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
}
