import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Thermometer, CloudRain, ArrowUp, ArrowDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import ClimateMap from '../components/ClimateMap';
import KPICard from '../components/KPICard';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { CurrentClimate, MapPoint } from '../types/climate';

const STATES = ['Maharashtra', 'Karnataka', 'Kerala', 'Tamil Nadu'];
const CENTERS: Record<string, [number, number]> = {
  Maharashtra: [19.5, 76.0], Karnataka: [14.0, 76.5], Kerala: [10.5, 76.5], 'Tamil Nadu': [11.0, 78.5],
};

export default function CurrentClimatePage() {
  const [state, setState] = useState('Maharashtra');
  const [data, setData] = useState<CurrentClimate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    climateApi.getCurrent(state).then(setData).catch(() => null).finally(() => setLoading(false));
  }, [state]);

  const mapPoints: MapPoint[] = (data?.locations || []).map(l => ({
    name: l.name, state, lat: l.lat, lon: l.lon, temperature: l.temperature, rainfall: l.rainfall,
    risk_score: 35, risk_class: 'Medium', value: l.temperature,
  }));

  if (loading) return <LoadingSpinner message="Fetching current climate state..." />;
  const s = data?.summary || { current_temperature: 0, current_rainfall: 0, max_temperature: 0, min_temperature: 0 };

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Current Climate State</h1>
        <p className="text-slate-400 mt-1">Real-time conditions · {data?.date}</p>
      </motion.div>
      <div className="flex flex-wrap gap-2 mb-6">
        {STATES.map(st => (
          <button key={st} onClick={() => setState(st)} className={`px-4 py-2 rounded-xl text-sm ${state === st ? 'bg-primary/15 text-primary border border-primary/30' : 'glass-card text-slate-400'}`}>{st}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <KPICard title="Current Temperature" value={s.current_temperature} unit="°C" icon={Thermometer} color="#FF6B6B" />
        <KPICard title="Current Rainfall" value={s.current_rainfall} unit="mm" icon={CloudRain} color="#1E88E5" />
        <KPICard title="Max Temperature" value={s.max_temperature} unit="°C" icon={ArrowUp} color="#FF4757" />
        <KPICard title="Min Temperature" value={s.min_temperature} unit="°C" icon={ArrowDown} color="#00E5FF" />
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">District Map · {state}</h2>
          <ClimateMap points={mapPoints} layer="temperature" height="350px" center={CENTERS[state]} zoom={6} />
        </div>
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Location Details</h2>
          <div className="space-y-3 max-h-[350px] overflow-y-auto">
            {(data?.locations || []).map(loc => (
              <div key={loc.name} className="flex justify-between p-3 rounded-xl bg-white/5">
                <div><p className="text-white font-medium">{loc.name}</p><p className="text-xs text-slate-500">Humidity: {loc.humidity}%</p></div>
                <div className="text-right"><p className="text-primary font-bold">{loc.temperature}°C</p><p className="text-xs text-secondary">{loc.rainfall} mm</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Temperature Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data?.temperature_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="value" stroke="#FF6B6B" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="text-lg font-semibold text-white mb-4">Rainfall Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data?.rainfall_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
              <Area type="monotone" dataKey="value" stroke="#1E88E5" fill="#1E88E566" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
