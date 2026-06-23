import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Thermometer, CloudRain, Target, AlertTriangle, Zap, Activity } from 'lucide-react';
import KPICard from '../components/KPICard';
import ClimateMap from '../components/ClimateMap';
import LoadingSpinner from '../components/LoadingSpinner';
import RiskGauge from '../components/RiskGauge';
import { climateApi, FALLBACK_KPIS, FALLBACK_MAP } from '../services/api';
import type { Alert, KPIs, MapPoint } from '../types/climate';

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIs>(FALLBACK_KPIS);
  const [mapPoints, setMapPoints] = useState<MapPoint[]>(FALLBACK_MAP);
  const [rainPoints, setRainPoints] = useState<MapPoint[]>(FALLBACK_MAP);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [layer, setLayer] = useState<'temperature' | 'rainfall'>('temperature');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      climateApi.getKPIs().catch(() => FALLBACK_KPIS),
      climateApi.getMapData('temperature').catch(() => FALLBACK_MAP),
      climateApi.getMapData('rainfall').catch(() => FALLBACK_MAP),
      climateApi.getAlerts().catch(() => []),
    ]).then(([k, temp, rain, a]) => { setKpis(k); setMapPoints(temp); setRainPoints(rain); setAlerts(a); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Initializing Mission Control..." />;

  const severityColor: Record<string, string> = {
    high: 'border-red-500/30 bg-red-500/10', medium: 'border-yellow-500/30 bg-yellow-500/10', low: 'border-green-500/30 bg-green-500/10',
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="text-primary" size={20} />
          <span className="text-xs text-accent flex items-center gap-1.5"><span className="live-dot w-2 h-2 rounded-full bg-accent inline-block" /> MISSION CONTROL ACTIVE</span>
        </div>
        <h1 className="text-3xl font-bold text-white">Climate Dashboard</h1>
        <p className="text-slate-400 mt-1">Real-time climate intelligence across India</p>
      </motion.div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <KPICard title="Avg Temperature" value={kpis.avg_temperature} unit="°C" icon={Thermometer} color="#FF6B6B" live />
        <KPICard title="Rainfall" value={kpis.rainfall} unit="mm" icon={CloudRain} color="#1E88E5" delay={0.1} live />
        <KPICard title="Forecast Accuracy" value={kpis.forecast_accuracy} unit="%" icon={Target} color="#00FFB3" delay={0.2} />
        <KPICard title="Climate Risk Index" value={kpis.climate_risk_index} unit="/100" icon={AlertTriangle} color="#FFB800" delay={0.3} />
        <KPICard title="Extreme Events" value={kpis.extreme_events} icon={Zap} color="#FF4757" delay={0.4} />
      </div>
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Interactive India Map</h2>
            <div className="flex gap-2">
              {(['temperature', 'rainfall'] as const).map(l => (
                <button key={l} onClick={() => setLayer(l)} className={`px-3 py-1 rounded-lg text-xs capitalize ${layer === l ? 'bg-primary/20 text-primary border border-primary/30' : 'text-slate-400'}`}>{l}</button>
              ))}
            </div>
          </div>
          <ClimateMap points={layer === 'temperature' ? mapPoints : rainPoints} layer={layer} height="380px" />
        </div>
        <div className="space-y-6">
          <div className="glass-card p-5 flex flex-col items-center">
            <h2 className="text-lg font-semibold text-white mb-4 self-start">Climate Risk</h2>
            <RiskGauge score={Math.round(kpis.climate_risk_index)} />
          </div>
          <div className="glass-card p-5">
            <h2 className="text-lg font-semibold text-white mb-4">Live Climate Status</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Grid Points</span><span className="text-primary">{kpis.temperature_grids}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Regions</span><span className="text-accent">{kpis.regions_covered}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Status</span><span className="text-accent">Operational</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="glass-card p-5">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Climate Alerts</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {alerts.map(alert => (
            <div key={alert.id} className={`p-4 rounded-xl border ${severityColor[alert.severity] || severityColor.low}`}>
              <div className="flex justify-between mb-1"><span className="text-sm font-medium text-white">{alert.type}</span><span className="text-[10px] text-slate-500 uppercase">{alert.severity}</span></div>
              <p className="text-xs text-slate-400">{alert.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
