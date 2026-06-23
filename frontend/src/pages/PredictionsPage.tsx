import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { Prediction } from '../types/climate';

const LOCATIONS = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Kolhapur', 'Chennai', 'Bengaluru', 'Kochi'];

export default function PredictionsPage() {
  const [location, setLocation] = useState('Pune');
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    climateApi.getPredictions(location).then(r => setPredictions(r.predictions)).catch(() => setPredictions([])).finally(() => setLoading(false));
  }, [location]);

  if (loading) return <LoadingSpinner message="Running AI prediction models..." />;

  const chartData = predictions.map(p => ({ horizon: `T+${p.horizon}`, temperature: p.predicted_temperature, rainfall: p.predicted_rainfall, confidence: p.confidence }));

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2"><Brain className="text-primary" size={24} /><span className="text-xs text-accent">XGBoost AI Engine</span></div>
        <h1 className="text-3xl font-bold text-white">AI-Based Predictions</h1>
        <p className="text-slate-400 mt-1">Multi-horizon forecasting with confidence intervals</p>
      </motion.div>
      <div className="flex flex-wrap gap-2 mb-6">
        {LOCATIONS.map(loc => (
          <button key={loc} onClick={() => setLocation(loc)} className={`px-3 py-1.5 rounded-lg text-sm ${location === loc ? 'bg-primary/15 text-primary border border-primary/30' : 'text-slate-400 glass-card'}`}>{loc}</button>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {predictions.map((p, i) => (
          <motion.div key={p.horizon} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5">
            <h3 className="text-primary font-semibold mb-4">T+{p.horizon} Forecast</h3>
            <div className="space-y-3">
              <div><p className="text-xs text-slate-500">Temperature</p><p className="text-2xl font-bold text-white">{p.predicted_temperature}°C</p>
                <p className="text-[10px] text-slate-600">{p.interval_lower}° – {p.interval_upper}°</p></div>
              <div><p className="text-xs text-slate-500">Rainfall</p><p className="text-2xl font-bold text-secondary">{p.predicted_rainfall} mm</p></div>
              <div className="pt-2 border-t border-white/5">
                <div className="flex justify-between"><span className="text-xs text-slate-500">Confidence</span><span className="text-accent font-bold">{p.confidence}%</span></div>
                <div className="w-full h-1.5 bg-white/5 rounded-full mt-1"><div className="h-full rounded-full bg-accent" style={{ width: `${p.confidence}%` }} /></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Forecast Comparison</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="horizon" tick={{ fill: '#64748b' }} /><YAxis tick={{ fill: '#64748b' }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
              <Legend /><Bar dataKey="temperature" fill="#FF6B6B" name="Temp (°C)" radius={[4,4,0,0]} />
              <Bar dataKey="rainfall" fill="#1E88E5" name="Rain (mm)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Confidence Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="horizon" tick={{ fill: '#64748b' }} /><YAxis domain={[50,100]} tick={{ fill: '#64748b' }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="confidence" stroke="#00FFB3" strokeWidth={3} dot={{ fill: '#00FFB3', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
