import { useEffect, useState } from 'react';
import { Users, TrendingUp, Clock, CheckCircle2, ArrowUpRight, ArrowDownRight, MapPin } from 'lucide-react';
import { fetchApi, Lead } from '../lib/api';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApi('/leads').then(data => {
      setLeads(data);
      setLoading(false);
    });
  }, []);

  const stats = [
    { label: 'Total de Leads', value: leads.length, icon: Users, trend: '+12%', trendUp: true },
    { label: 'Faturamento Estimado', value: 'R$ 45.200', icon: TrendingUp, trend: '+5.4%', trendUp: true },
    { label: 'Tempo de Resposta Médio', value: '14 min', icon: Clock, trend: '-2 min', trendUp: true },
    { label: 'Conversão', value: '24%', icon: CheckCircle2, trend: '-1.2%', trendUp: false },
  ];

  const chartData = [
    { name: 'Seg', leads: 40, sales: 2400 },
    { name: 'Ter', leads: 30, sales: 1398 },
    { name: 'Qua', leads: 20, sales: 9800 },
    { name: 'Qui', leads: 27, sales: 3908 },
    { name: 'Sex', leads: 18, sales: 4800 },
    { name: 'Sáb', leads: 23, sales: 3800 },
    { name: 'Dom', leads: 34, sales: 4300 },
  ];

  const geoData = leads.reduce((acc: any[], lead) => {
    if (!lead.address) return acc;
    const city = lead.address.split(',')[0].trim();
    const existing = acc.find(item => item.name === city);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: city, value: 1 });
    }
    return acc;
  }, []).sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-[#E4E3E0] shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-[#F5F5F4] rounded-lg">
                <stat.icon className="text-[#16a34a]" size={20} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                stat.trendUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
              )}>
                {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[#8E9299] text-sm font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-[#E4E3E0] shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-lg italic serif tracking-tight">Captação Semanal</h4>
            <select className="text-sm border-none bg-transparent font-medium cursor-pointer focus:ring-0">
               <option>Últimos 7 dias</option>
               <option>Últimos 30 dias</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5F5F4" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E9299' }} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="leads" stroke="#16a34a" strokeWidth={2} fillOpacity={1} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-[#E4E3E0] shadow-sm">
           <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-lg italic serif tracking-tight">Concentração Geográfica</h4>
            <div className="p-1 px-2 bg-[#F5F5F4] rounded-lg text-[10px] font-bold uppercase tracking-widest text-[#8E9299]">Heatmap</div>
          </div>
          <div className="space-y-6">
            {geoData.length > 0 ? geoData.map((item, i) => (
              <div key={item.name} className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wide">
                  <span className="text-[#141414]">{item.name}</span>
                  <span className="text-[#8E9299]">{item.value} leads</span>
                </div>
                <div className="h-3 w-full bg-[#F5F5F4] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.value / leads.length) * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 1 }}
                    className={cn(
                      "h-full rounded-full transition-all duration-1000",
                      i === 0 ? "bg-[#16a34a]" : 
                      i === 1 ? "bg-[#16a34a]/80" : 
                      i === 2 ? "bg-[#16a34a]/60" : "bg-[#16a34a]/40"
                    )}
                  />
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-12 h-12 bg-[#F5F5F4] rounded-full flex items-center justify-center text-[#8E9299]">
                  <MapPin size={24} />
                </div>
                <p className="text-sm text-[#8E9299]">Nenhum dado geográfico disponível para gerar o mapa de calor.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-[#E4E3E0] shadow-sm">
           <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-lg italic serif tracking-tight">Vendas por Período</h4>
            <div className="flex gap-2">
               <div className="w-3 h-3 rounded-full bg-[#16a34a]"></div>
               <span className="text-xs text-[#8E9299] font-medium uppercase tracking-widest">Revenue</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5F5F4" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E9299' }} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  cursor={{ fill: '#F5F5F4' }}
                />
                <Bar dataKey="sales" fill="#16a34a" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recents */}
      <div className="bg-white rounded-3xl border border-[#E4E3E0] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#E4E3E0] flex justify-between items-center">
           <h4 className="font-bold text-lg italic serif tracking-tight">Leads Recentes</h4>
           <button className="text-sm font-medium hover:underline">Ver todos</button>
        </div>
        <div className="divide-y divide-[#E4E3E0]">
           {leads.slice(0, 5).map((lead) => (
             <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-[#F5F5F4] transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-[#16a34a] text-white flex items-center justify-center font-bold text-sm">
                      {lead.name.charAt(0)}
                   </div>
                   <div>
                      <p className="font-bold text-sm tracking-tight">{lead.name}</p>
                      <p className="text-[#8E9299] text-xs font-mono">{lead.email}</p>
                   </div>
                </div>
                <div className="flex items-center gap-8">
                   <div className="text-right">
                      <p className="text-xs font-medium uppercase tracking-widest text-[#8E9299] mb-1">Status</p>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#E4E3E0]">
                         {lead.status}
                      </span>
                   </div>
                   <div className="text-right w-24 hidden md:block">
                      <p className="text-xs font-medium uppercase tracking-widest text-[#8E9299] mb-1">Fonte</p>
                      <p className="text-xs font-bold">{lead.source}</p>
                   </div>
                </div>
             </div>
           ))}
           {leads.length === 0 && (
             <div className="p-12 text-center text-[#8E9299]">
                Nenhum lead encontrado.
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

