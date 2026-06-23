import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe2, Play, Pause, Thermometer, CloudRain, AlertTriangle } from 'lucide-react';
import ClimateMap from '../components/ClimateMap';
import LoadingSpinner from '../components/LoadingSpinner';
import RiskGauge from '../components/RiskGauge';
import { climateApi } from '../services/api';
import type { DigitalTwinState, MapPoint } from '../types/climate';

const TIMELINE = [
  { offset: 0, label: 'Today' },
  { offset: 1, label: 'Tomorrow' },
  { offset: 3, label: '+3 Days' },
  { offset: 7, label: '+7 Days' },
];

export default function DigitalTwinPage() {
  const [dayOffset, setDayOffset] = useState(0);
  const [layer, setLayer] = useState<'temperature' | 'rainfall' | 'risk'>('temperature');
  const [twinState, setTwinState] = useState<DigitalTwinState | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  const fetchTwin = useCallback((offset: number) => {
    setLoading(true);
    climateApi.getDigitalTwin(offset).then(setTwinState).catch(() => null).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchTwin(dayOffset); }, [dayOffset, fetchTwin]);

  useEffect(() => {
    if (!playing) return;
    let idx = TIMELINE.findIndex(t => t.offset === dayOffset);
    const timer = setInterval(() => {
      idx = (idx + 1) % TIMELINE.length;
      setDayOffset(TIMELINE[idx].offset);
    }, 3000);
    return () => clearInterval(timer);
  }, [playing, dayOffset]);

  const mapPoints: MapPoint[] = (twinState?.locations || []).map(l => ({
    name: l.name, state: l.state, lat: l.lat, lon: l.lon,
    temperature: l.temperature, rainfall: l.rainfall, risk_score: l.risk_score, risk_class: l.risk_class,
    value: layer === 'temperature' ? l.temperature : layer === 'rainfall' ? l.rainfall : l.risk_score,
  }));

  const avgTemp = mapPoints.length ? mapPoints.reduce((s, p) => s + p.temperature, 0) / mapPoints.length : 0;
  const avgRain = mapPoints.length ? mapPoints.reduce((s, p) => s + p.rainfall, 0) / mapPoints.length : 0;
  const avgRisk = mapPoints.length ? mapPoints.reduce((s, p) => s + p.risk_score, 0) / mapPoints.length : 0;

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Globe2 className="text-primary animate-float" size={28} />
          <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs">DIGITAL TWIN ENGINE</span>
        </div>
        <h1 className="text-3xl font-bold gradient-text">Climate Digital Twin</h1>
        <p className="text-slate-400 mt-1">Dynamic virtual replica — current state → future evolution</p>
      </motion.div>

      <div className="glass-card p-6 mb-6 gradient-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Climate Evolution Timeline</h2>
          <button onClick={() => setPlaying(!playing)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
            {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'Pause' : 'Animate'}
          </button>
        </div>
        <input type="range" min={0} max={3} step={1} value={TIMELINE.findIndex(t => t.offset === dayOffset)}
          onChange={e => setDayOffset(TIMELINE[parseInt(e.target.value)].offset)}
          className="w-full h-2 rounded-full appearance-none cursor-pointer mb-2"
          style={{ background: 'linear-gradient(to right, #00E5FF, #1E88E5, #00FFB3)' }} />
        <div className="flex justify-between mb-4">
          {TIMELINE.map(t => (
            <button key={t.offset} onClick={() => setDayOffset(t.offset)}
              className={`text-sm ${dayOffset === t.offset ? 'text-primary font-bold' : 'text-slate-500'}`}>{t.label}</button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={dayOffset} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-4">
            <span className="live-dot w-3 h-3 rounded-full bg-accent inline-block" />
            <span className="text-white font-medium">{twinState?.label || 'Loading...'}</span>
            <span className="text-slate-400 text-sm">{twinState?.locations?.length || 0} nodes active</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          { key: 'temperature' as const, label: 'Temperature Layer', icon: Thermometer },
          { key: 'rainfall' as const, label: 'Rainfall Layer', icon: CloudRain },
          { key: 'risk' as const, label: 'Climate Risk Layer', icon: AlertTriangle },
        ]).map(l => (
          <button key={l.key} onClick={() => setLayer(l.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm ${layer === l.key ? 'bg-primary/15 text-primary border border-primary/30' : 'glass-card text-slate-400'}`}>
            <l.icon size={16} /> {l.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {loading ? <LoadingSpinner message="Updating digital twin state..." /> : (
            <motion.div key={`${dayOffset}-${layer}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4">
              <ClimateMap points={mapPoints} layer={layer} height="500px" />
            </motion.div>
          )}
        </div>
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm text-slate-400 mb-3">Current → Future State</h3>
            <p className="text-xs text-slate-500">Avg Temperature</p>
            <motion.p key={avgTemp} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-2xl font-bold text-red-400 mb-3">{avgTemp.toFixed(1)}°C</motion.p>
            <p className="text-xs text-slate-500">Avg Rainfall</p>
            <motion.p key={avgRain} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-2xl font-bold text-secondary">{avgRain.toFixed(1)} mm</motion.p>
          </div>
          <div className="glass-card p-5 flex flex-col items-center"><RiskGauge score={Math.round(avgRisk)} label="Network Risk" /></div>
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Twin Nodes</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {mapPoints.slice(0, 8).map(p => (
                <div key={p.name} className="flex justify-between text-xs">
                  <span className="text-slate-400">{p.name}</span>
                  <span className="text-primary">{layer === 'temperature' ? `${p.temperature}°` : layer === 'rainfall' ? `${p.rainfall}mm` : p.risk_score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
