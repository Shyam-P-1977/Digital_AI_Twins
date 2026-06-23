import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number | string;
  unit?: string;
  icon: LucideIcon;
  color?: string;
  delay?: number;
  live?: boolean;
}

export default function KPICard({ title, value, unit, icon: Icon, color = '#00E5FF', delay = 0, live }: KPICardProps) {
  const numValue = typeof value === 'number' ? value : parseFloat(value);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (isNaN(numValue)) return;
    let start = 0;
    const step = numValue / 94;
    const timer = setInterval(() => {
      start += step;
      if (start >= numValue) { setDisplay(numValue); clearInterval(timer); }
      else setDisplay(start);
    }, 16);
    return () => clearInterval(timer);
  }, [numValue]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}
      className="glass-card glass-card-hover p-5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ background: `radial-gradient(circle, ${color}, transparent)` }} />
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg" style={{ background: `${color}15` }}>
          <Icon size={20} style={{ color }} />
        </div>
        {live && (
          <div className="flex items-center gap-1.5 text-xs text-accent">
            <span className="live-dot w-2 h-2 rounded-full bg-accent inline-block" /> LIVE
          </div>
        )}
      </div>
      <p className="text-slate-400 text-sm mb-1">{title}</p>
      <p className="text-2xl font-bold text-white">
        {isNaN(numValue) ? value : display.toFixed(typeof value === 'number' && !Number.isInteger(value) ? 1 : 0)}
        {unit && <span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>}
      </p>
    </motion.div>
  );
}
