import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Satellite, Cloud, Thermometer, Droplets, RefreshCw } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { DataSource } from '../types/climate';

const ICONS: Record<string, typeof Database> = {
  'imd-rainfall': Droplets, 'imd-max-temp': Thermometer, 'imd-min-temp': Thermometer,
  'insat-lst': Satellite, 'insat-sst': Cloud, 'insat-rainfall': Droplets,
};

export default function DataSourcesPage() {
  const [sources, setSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    climateApi.getDataSources().then(setSources).catch(() => setSources([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading data source catalog..." />;

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2"><Database className="text-primary" size={24} /><span className="text-xs text-primary">IMD & INSAT Integration</span></div>
        <h1 className="text-3xl font-bold text-white">Data Sources</h1>
        <p className="text-slate-400 mt-1">National meteorological and satellite datasets</p>
      </motion.div>
      <div className="grid md:grid-cols-2 gap-6">
        {sources.map((source, i) => {
          const Icon = ICONS[source.id] || Database;
          return (
            <motion.div key={source.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card p-6 glass-card-hover">
              <div className="flex gap-4">
                <div className="p-3 rounded-xl bg-primary/10 shrink-0"><Icon className="text-primary" size={24} /></div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <h3 className="text-white font-semibold">{source.name}</h3>
                    <span className="flex items-center gap-1 text-[10px] text-accent"><RefreshCw size={10} /> {source.update_frequency}</span>
                  </div>
                  <p className="text-xs text-secondary mb-2">{source.provider}</p>
                  <p className="text-sm text-slate-400 mb-4">{source.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {source.variables.map(v => <span key={v} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-300">{v}</span>)}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-white/5"><p className="text-slate-500">Resolution</p><p className="text-white">{source.resolution}</p></div>
                    <div className="p-2 rounded-lg bg-white/5"><p className="text-slate-500">Coverage</p><p className="text-white">{source.coverage}</p></div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
