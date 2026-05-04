import { useState } from 'react';
import { X, User, Mail, Phone, Building2, Save, Loader2, CheckCircle2, MapPin, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchApi } from '../lib/api';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function LeadModal({ isOpen, onClose, onSuccess }: LeadModalProps) {
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    potential_value: '',
    status: 'novo lead'
  });

  const validateEmail = (email: string) => {
    if (!email) return true; // Optional field
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string) => {
    if (!phone) return true; // Optional field
    // Basic validation: at least 10 digits
    return /^\(?[0-9]{2}\)?\s?[0-9]{4,5}-?[0-9]{4}$/.test(phone) || /^[0-9]{10,11}$/.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (!validateEmail(formData.email)) {
      alert("Por favor, insira um e-mail válido.");
      return;
    }

    if (!validatePhone(formData.phone)) {
      alert("Por favor, insira um telefone válido (ex: 11999999999).");
      return;
    }

    setLoading(true);
    try {
      await fetchApi('/leads', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          source: 'manual'
        })
      });
      
      setShowSuccess(true);
      onSuccess();
      setFormData({ name: '', email: '', phone: '', company: '', address: '', potential_value: '', status: 'novo lead' });
      
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 2000);
    } catch (error) {
      console.error("Error creating lead:", error);
      alert("Erro ao criar lead. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (showSuccess) return;
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#141414]/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-[#E4E3E0]"
          >
            <div className="p-6 border-b border-[#E4E3E0] flex justify-between items-center bg-[#F5F5F4]/30">
               <div>
                  <h3 className="text-xl font-bold italic serif tracking-tight">Novo Lead</h3>
                  <p className="text-xs text-[#8E9299] font-medium uppercase tracking-widest mt-1">Cadastro Manual</p>
               </div>
               <button onClick={handleClose} className="p-2 hover:bg-white rounded-full transition-colors text-[#8E9299] hover:text-[#141414]">
                  <X size={20} />
               </button>
            </div>

            <div className="relative">
              <AnimatePresence mode="wait">
                {showSuccess ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-12 flex flex-col items-center justify-center text-center space-y-4"
                  >
                    <div className="w-16 h-16 bg-[#F0FDF4] text-[#16a34a] rounded-full flex items-center justify-center">
                      <CheckCircle2 size={32} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold">Lead Salvo!</h4>
                      <p className="text-[#8E9299] mt-2">O novo lead foi cadastrado com sucesso no seu CRM.</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit} 
                    className="p-8 space-y-6"
                  >
               <div className="space-y-4">
                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">Nome Completo *</label>
                     <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299] group-focus-within:text-[#16a34a] transition-colors" size={18} />
                        <input 
                           autoFocus
                           required
                           type="text" 
                           value={formData.name}
                           onChange={e => setFormData({...formData, name: e.target.value})}
                           placeholder="Ex: João Silva"
                           className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium"
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="relative group">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">E-mail</label>
                        <div className="relative">
                           <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                           <input 
                              type="email" 
                              value={formData.email}
                              onChange={e => setFormData({...formData, email: e.target.value})}
                              placeholder="joao@email.com"
                              className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium text-sm"
                           />
                        </div>
                     </div>
                     <div className="relative group">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">WhatsApp / Celular</label>
                        <div className="relative">
                           <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                           <input 
                              type="tel" 
                              value={formData.phone}
                              onChange={e => setFormData({...formData, phone: e.target.value})}
                              placeholder="(11) 99999-9999"
                              className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium text-sm"
                           />
                        </div>
                     </div>
                  </div>

                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">Empresa</label>
                     <div className="relative">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                        <input 
                           type="text" 
                           value={formData.company}
                           onChange={e => setFormData({...formData, company: e.target.value})}
                           placeholder="Nexus Tech Ltda"
                           className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium"
                        />
                     </div>
                  </div>

                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">Endereço / Localização</label>
                     <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                        <input 
                           type="text" 
                           value={formData.address}
                           onChange={e => setFormData({...formData, address: e.target.value})}
                           placeholder="Ex: São Paulo, SP ou Endereço Completo"
                           className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium"
                        />
                     </div>
                  </div>

                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">Valor Potencial (R$)</label>
                     <div className="relative">
                        <Coins className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                        <input 
                           type="number" 
                           value={formData.potential_value}
                           onChange={e => setFormData({...formData, potential_value: e.target.value})}
                           placeholder="Ex: 5000"
                           className="w-full pl-12 pr-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium"
                        />
                     </div>
                  </div>

                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-1.5 block ml-1">Status Inicial</label>
                     <select 
                        value={formData.status}
                        onChange={e => setFormData({...formData, status: e.target.value})}
                        className="w-full px-4 py-3 bg-[#F5F5F4] border-2 border-transparent focus:border-[#16a34a] focus:bg-white rounded-2xl transition-all outline-none font-medium"
                     >
                        <option value="novo lead">Novo Lead</option>
                        <option value="contatado">Contatado</option>
                        <option value="qualificado">Qualificado</option>
                        <option value="proposta">Proposta</option>
                     </select>
                  </div>
               </div>

               <div className="pt-4">
                  <button 
                     disabled={loading}
                     type="submit"
                     className="w-full bg-[#16a34a] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all shadow-xl shadow-gray-200 disabled:opacity-70"
                  >
                     {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                     Salvar Lead no CRM
                  </button>
               </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
