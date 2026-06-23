import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, TrendingDown, Minus, AlertTriangle, Info } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { ClimateInsight } from '../types/climate';

const SEVERITY: Record<string, { border: string; icon: typeof Info; color: string }> = {
  info: { border: 'border-primary/30 bg-primary/5', icon: Info, color: '#00E5FF' },
  warning: { border: 'border-yellow-500/30 bg-yellow-500/5', icon: AlertTriangle, color: '#FFB800' },
  alert: { border: 'border-red-500/30 bg-red-500/5', icon: AlertTriangle, color: '#FF4757' },
};

const RISK_DATA = [
  { name: 'Low', value: 35, color: '#00FFB3' },
  { name: 'Medium', value: 45, color: '#FFB800' },
  { name: 'High', value: 20, color: '#FF4757' },
];

export default function InsightsPage() {
  const [insights, setInsights] = useState<ClimateInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    climateApi.getInsights().then(setInsights).catch(() => setInsights([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Generating AI climate insights..." />;

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'up') return <TrendingUp size={14} className="text-red-400" />;
    if (trend === 'down') return <TrendingDown size={14} className="text-blue-400" />;
    return <Minus size={14} className="text-slate-400" />;
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2"><Lightbulb className="text-accent" size={24} /><span className="text-xs text-accent">AI-Generated Intelligence</span></div>
        <h1 className="text-3xl font-bold text-white">Climate Insights</h1>
        <p className="text-slate-400 mt-1">Anomaly detection, risk ranking, and seasonal analysis</p>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {insights.map((insight, i) => {
          const st = SEVERITY[insight.severity] || SEVERITY.info;
          const Icon = st.icon;
          return (
            <motion.div key={insight.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className={`glass-card p-5 border ${st.border}`}>
              <div className="flex justify-between mb-3"><Icon size={20} style={{ color: st.color }} /><TrendIcon trend={insight.trend} /></div>
              <h3 className="text-white font-semibold mb-1">{insight.title}</h3>
              <p className="text-xs text-slate-400 mb-3">{insight.description}</p>
              <p className="text-lg font-bold" style={{ color: st.color }}>{insight.value}</p>
            </motion.div>
          );
        })}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Risk Classification</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart><Pie data={RISK_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
              {RISK_DATA.map(e => <Cell key={e.name} fill={e.color} />)}
            </Pie><Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} /></PieChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Insight Values</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={insights.map((i, idx) => ({ name: `Insight ${idx+1}`, score: parseFloat(i.value) || 50 }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} /><YAxis tick={{ fill: '#64748b' }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
              <Bar dataKey="score" fill="#00E5FF" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
