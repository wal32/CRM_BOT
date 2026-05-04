import { useState } from 'react';
import { 
  Users, 
  LayoutDashboard, 
  Kanban, 
  MessageSquare, 
  BrainCircuit, 
  Menu,
  X,
  Plus,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Internal Components (will create these next)
import Dashboard from './components/Dashboard';
import Funnel from './components/Funnel';
import LeadsList from './components/LeadsList';
import Messenger from './components/Messenger';
import AITraining from './components/AITraining';
import WhatsAppIntegration from './components/WhatsAppIntegration';
import LeadModal from './components/LeadModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'funnel', label: 'Funil de Vendas', icon: Kanban },
    { id: 'leads', label: 'Leads', icon: Users },
    { id: 'chat', label: 'Mensagens (WhatsApp)', icon: MessageSquare },
    { id: 'ai', label: 'Treinamento IA', icon: BrainCircuit },
    { id: 'integration', label: 'Integração WhatsApp', icon: MessageSquare },
  ];

  const handleLeadAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex h-screen bg-[#F5F5F4] font-sans text-[#141414]">
      {/* Sidebar Overlay (Mobile Only) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-white border-r border-[#E4E3E0] transition-all duration-300 flex flex-col fixed inset-y-0 left-0 z-[70] lg:relative lg:translate-x-0",
          isSidebarOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0 lg:w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3 border-b border-[#E4E3E0] mb-4">
          <div className="w-8 h-8 bg-[#16a34a] rounded-lg flex items-center justify-center shrink-0">
            <BrainCircuit className="text-white w-5 h-5" />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight flex-1 truncate">NexusAI CRM</span>}
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto overflow-x-hidden">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-[#16a34a] text-white shadow-lg" 
                    : "text-[#8E9299] hover:bg-[#F5F5F4] hover:text-[#16a34a]"
                )}
              >
                <Icon size={20} className="shrink-0" />
                {isSidebarOpen && <span className="font-medium text-sm truncate">{tab.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E4E3E0]">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-4 px-4 py-3 text-[#8E9299] hover:text-[#141414] transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            {isSidebarOpen && <span className="font-medium text-sm">Recolher</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-[#E4E3E0] flex items-center justify-between px-4 lg:px-8 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-[#8E9299] lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-base lg:text-lg font-semibold truncate">
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
             <button className="p-2 text-[#8E9299] hover:text-[#16a34a] hidden sm:block">
                <Search size={20} />
             </button>
             <button 
               onClick={() => setIsLeadModalOpen(true)}
               className="bg-[#16a34a] text-white px-3 py-1.5 lg:px-4 lg:py-2 rounded-lg text-xs lg:text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity active:scale-95"
             >
                <Plus size={16} />
                <span className="hidden sm:inline">Novo Lead</span>
             </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-[#F5F5F4]">
           <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${refreshKey}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {activeTab === 'dashboard' && <Dashboard />}
                {activeTab === 'funnel' && <Funnel />}
                {activeTab === 'leads' && <LeadsList />}
                {activeTab === 'chat' && <Messenger />}
                {activeTab === 'ai' && <AITraining />}
                {activeTab === 'integration' && <WhatsAppIntegration />}
              </motion.div>
           </AnimatePresence>
        </div>
      </main>

      <LeadModal 
        isOpen={isLeadModalOpen} 
        onClose={() => setIsLeadModalOpen(false)} 
        onSuccess={handleLeadAdded}
      />
    </div>
  );
}
