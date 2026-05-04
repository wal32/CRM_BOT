import { useState, useEffect } from 'react';
import { fetchApi, Knowledge, AppSettings } from '../lib/api';
import { cn } from '../lib/utils';
import { BrainCircuit, Plus, Trash2, Save, Sparkles, FileText, Settings, Loader2, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';
import { motion } from 'motion/react';

export default function AITraining() {
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    bot_name: 'NexusAI',
    company_name: '',
    bot_tone: 'amigável',
    auto_pilot: 'true'
  });
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isSavingKnowledge, setIsSavingKnowledge] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchApi('/knowledge').then(setKnowledge);
    fetchApi('/settings').then(setSettings);
  }, []);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await fetchApi('/settings', {
        method: 'POST',
        body: JSON.stringify({ settings })
      });
      alert('Configurações de identidade salvas com sucesso!');
    } catch (error) {
       console.error(error);
       alert('Erro ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSave = async () => {
    if (!content) return;
    setIsSavingKnowledge(true);
    try {
      const resp = await fetchApi('/knowledge', {
        method: 'POST',
        body: JSON.stringify({ content, image_url: imageUrl, video_url: videoUrl })
      });
      setKnowledge([{ id: resp.id, title: resp.title, content, image_url: imageUrl, video_url: videoUrl, created_at: new Date().toISOString() }, ...knowledge]);
      setContent('');
      setImageUrl('');
      setVideoUrl('');
      setIsAdding(false);
      alert('Conhecimento salvo na memória da IA!');
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar no conhecimento da IA.');
    } finally {
      setIsSavingKnowledge(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setImageUrl(data.url);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Erro ao fazer upload da imagem.');
    } finally {
      setUploadingImage(false);
    }
  };

  const deleteItem = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir esta informação da memória da IA?")) return;
    await fetchApi(`/knowledge/${id}`, { method: 'DELETE' });
    setKnowledge(prev => prev.filter(k => k.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 rounded-3xl border border-[#E4E3E0] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <BrainCircuit size={120} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-[#141414] rounded-lg">
                <Sparkles className="text-white" size={24} />
             </div>
             <h3 className="text-2xl font-bold tracking-tight italic serif">IA Ensinável</h3>
          </div>
          <p className="text-[#8E9299] max-w-xl">
            Alimente a inteligência do seu CRM com informações sobre seus produtos, serviços e processos de venda. A IA usará este contexto para responder leads automaticamente.
          </p>
        </div>
      </div>

      {/* Bot Identity Settings */}
      <div className="bg-white p-8 rounded-3xl border border-[#E4E3E0] shadow-sm">
        <div className="flex items-center gap-3 mb-6">
           <Settings size={20} className="text-[#16a34a]" />
           <h4 className="font-bold text-lg italic serif tracking-tight">Identidade da IA</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">Nome da sua Empresa</label>
              <input 
                type="text" 
                value={settings.company_name}
                onChange={e => setSettings({...settings, company_name: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-[#F5F5F4] border-none focus:ring-2 focus:ring-[#141414] font-medium"
                placeholder="Ex: Nexus Solutions"
              />
           </div>
           <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">Nome do Assistente (Bot)</label>
              <input 
                type="text" 
                value={settings.bot_name}
                onChange={e => setSettings({...settings, bot_name: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-[#F5F5F4] border-none focus:ring-2 focus:ring-[#141414] font-medium"
                placeholder="Ex: IANexus"
              />
           </div>
           <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">Tom de Voz</label>
              <select 
                value={settings.bot_tone}
                onChange={e => setSettings({...settings, bot_tone: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-[#F5F5F4] border-none focus:ring-2 focus:ring-[#141414] font-medium"
              >
                <option value="amigável">Amigável e Descontraído</option>
                <option value="profissional">Profissional e Direto</option>
                <option value="técnico">Especialista e Técnico</option>
                <option value="entusiasta">Entusiasta e Persuasivo</option>
              </select>
           </div>
           <div className="flex items-end">
              <button 
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="w-full h-[52px] bg-[#16a34a] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50"
              >
                {savingSettings ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Atualizar Identidade
              </button>
           </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
         <h4 className="font-bold text-sm uppercase tracking-widest text-[#8E9299]">Base de Conhecimento</h4>
         <button 
           onClick={() => setIsAdding(!isAdding)}
           className="bg-[#141414] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
          >
            {isAdding ? 'Cancelar' : <><Plus size={16} /> Adicionar Contexto</>}
         </button>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl border-2 border-[#16a34a] shadow-xl space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">Anexar Foto / Imagem</label>
              <div className="flex items-center gap-3">
                 <label className="flex-1">
                    <div className={cn(
                      "w-full h-[52px] px-4 rounded-xl bg-[#F5F5F4] border-2 border-dashed border-[#E4E3E0] flex items-center justify-center gap-2 cursor-pointer hover:border-[#16a34a] transition-all overflow-hidden",
                      imageUrl && "border-[#16a34a] bg-[#16a34a]/5"
                    )}>
                       {uploadingImage ? (
                         <Loader2 className="animate-spin text-[#16a34a]" size={20} />
                       ) : imageUrl ? (
                         <>
                           <img src={imageUrl} alt="Uploaded" className="w-8 h-8 rounded object-cover" />
                           <span className="text-xs font-bold text-[#16a34a] truncate">Imagem Anexada</span>
                         </>
                       ) : (
                         <>
                           <ImageIcon className="text-[#8E9299]" size={20} />
                           <span className="text-xs font-bold text-[#8E9299]">Clique para selecionar</span>
                         </>
                       )}
                       <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </div>
                 </label>
                 {imageUrl && (
                   <button 
                     onClick={() => setImageUrl('')}
                     className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"
                   >
                      <Trash2 size={20} />
                   </button>
                 )}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">URL do Vídeo</label>
              <div className="relative">
                <VideoIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E9299]" size={18} />
                <input 
                  type="text" 
                  value={videoUrl}
                  onChange={e => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#F5F5F4] border-none focus:ring-2 focus:ring-[#16a34a] font-medium"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-[#8E9299] mb-2">Conteúdo / Instruções</label>
            <textarea 
              rows={8}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Descreva o contexto ou informações que a IA deve saber..."
              className="w-full px-4 py-3 rounded-xl bg-[#F5F5F4] border-none focus:ring-2 focus:ring-[#16a34a] font-medium resize-none text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
             <button 
               onClick={handleSave}
               disabled={isSavingKnowledge}
               className="bg-[#16a34a] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
             >
                {isSavingKnowledge ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                Salvar na Memória da IA
             </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {knowledge.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-2xl border border-[#E4E3E0] hover:border-[#16a34a] transition-colors group">
             <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-[#F5F5F4] flex items-center justify-center text-[#16a34a] overflow-hidden">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <FileText size={20} />
                      )}
                   </div>
                   <div>
                      <h5 className="font-bold text-sm tracking-tight">{item.title}</h5>
                      <p className="text-[10px] font-medium text-[#8E9299] uppercase tracking-widest">
                        {new Date(item.created_at).toLocaleDateString()} 
                        {item.image_url && " • Possui Imagem"}
                        {item.video_url && " • Possui Vídeo"}
                      </p>
                   </div>
                </div>
                <button 
                  onClick={() => deleteItem(item.id)}
                  className="text-[#E4E3E0] hover:text-red-500 transition-colors"
                >
                   <Trash2 size={18} />
                </button>
             </div>
             <p className="text-xs text-[#8E9299] line-clamp-4 leading-relaxed italic font-serif">
                "{item.content}"
             </p>
          </div>
        ))}

        {knowledge.length === 0 && !isAdding && (
          <div className="col-span-full py-12 bg-[#E4E3E0]/30 border-2 border-dashed border-[#E4E3E0] rounded-3xl text-center">
             <BrainCircuit size={40} className="mx-auto mb-4 text-[#8E9299] opacity-50" />
             <p className="text-[#8E9299] font-medium">Sua IA ainda não recebeu treinamento.</p>
             <p className="text-xs text-[#8E9299] mt-1">Adicione manuais ou scripts de venda acima.</p>
          </div>
        )}
      </div>
    </div>
  );
}
