import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Play, Thermometer, CloudRain, Droplets, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import RiskGauge from '../components/RiskGauge';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { ScenarioResult } from '../types/climate';

const LOCATIONS = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Kolhapur'];

export default function SimulatorPage() {
  const [location, setLocation] = useState('Pune');
  const [tempDelta, setTempDelta] = useState(0);
  const [rainDelta, setRainDelta] = useState(0);
  const [humidityDelta, setHumidityDelta] = useState(0);
  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await climateApi.runScenario({
        location,
        temp_delta: tempDelta,
        rainfall_delta_pct: rainDelta,
        humidity_delta: humidityDelta,
      });
      setResult(res);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const compareData = result ? [
    { metric: 'Temperature', before: result.before.temperature, after: result.after.temperature },
    { metric: 'Rainfall', before: result.before.rainfall, after: result.after.rainfall },
    { metric: 'Humidity', before: result.before.humidity, after: result.after.humidity },
  ] : [];

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <FlaskConical className="text-accent" size={24} />
          <span className="text-xs text-accent">What-If Scenario Engine</span>
        </div>
        <h1 className="text-3xl font-bold text-white">Scenario Simulator</h1>
        <p className="text-slate-400 mt-1">Modify climate parameters and observe predicted impacts</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="glass-card p-6 space-y-6">
          <div>
            <label className="text-sm text-slate-400 mb-2 block">Location</label>
            <select
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:border-primary/50 outline-none"
            >
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-400 flex items-center gap-1"><Thermometer size={14} /> Temperature</label>
              <span className="text-primary font-bold">{tempDelta > 0 ? '+' : ''}{tempDelta}°C</span>
            </div>
            <input type="range" min={-5} max={5} step={0.5} value={tempDelta} onChange={e => setTempDelta(parseFloat(e.target.value))}
              className="w-full" />
            <div className="flex justify-between text-[10px] text-slate-600 mt-1"><span>-5°C</span><span>+5°C</span></div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-400 flex items-center gap-1"><CloudRain size={14} /> Rainfall</label>
              <span className="text-secondary font-bold">{rainDelta > 0 ? '+' : ''}{rainDelta}%</span>
            </div>
            <input type="range" min={-50} max={50} step={5} value={rainDelta} onChange={e => setRainDelta(parseFloat(e.target.value))}
              className="w-full" />
            <div className="flex justify-between text-[10px] text-slate-600 mt-1"><span>-50%</span><span>+50%</span></div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-400 flex items-center gap-1"><Droplets size={14} /> Humidity (Optional)</label>
              <span className="text-accent font-bold">{humidityDelta > 0 ? '+' : ''}{humidityDelta}%</span>
            </div>
            <input type="range" min={-30} max={30} step={5} value={humidityDelta} onChange={e => setHumidityDelta(parseFloat(e.target.value))}
              className="w-full" />
          </div>

          <button
            onClick={runSimulation}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-background font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Play size={18} />
            {loading ? 'Running...' : 'Run Simulation'}
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
          {loading && <LoadingSpinner message="Running scenario simulation..." />}
          <AnimatePresence>
            {result && !loading && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Predicted Temp', value: `${result.after.temperature}°C`, color: '#FF6B6B' },
                    { label: 'Predicted Rain', value: `${result.after.rainfall} mm`, color: '#1E88E5' },
                    { label: 'Drought Risk', value: `${result.drought_risk}%`, color: '#FFB800' },
                    { label: 'Flood Risk', value: `${result.flood_risk}%`, color: '#FF4757' },
                  ].map(item => (
                    <div key={item.label} className="glass-card p-4 text-center">
                      <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                      <p className="text-xl font-bold" style={{ color: item.color }}>{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass-card p-5">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                      <AlertTriangle size={16} className="text-yellow-400" />
                      Before vs After
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={compareData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
                        <Legend />
                        <Bar dataKey="before" fill="#64748b" name="Before" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="after" fill="#00E5FF" name="After" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="glass-card p-5 flex flex-col items-center justify-center">
                    <RiskGauge score={Math.round(result.climate_risk_score)} label={`Risk: ${result.risk_classification}`} size={180} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!result && !loading && (
            <div className="glass-card p-12 text-center">
              <FlaskConical className="mx-auto text-slate-600 mb-4" size={48} />
              <p className="text-slate-500">Adjust parameters and run a simulation to see climate impact predictions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
