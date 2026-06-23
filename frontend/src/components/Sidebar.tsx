import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, CloudSun, Brain, Globe2, FlaskConical,
  Lightbulb, Database, Info, ChevronLeft, ChevronRight, Satellite,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/current', label: 'Current Climate', icon: CloudSun },
  { to: '/predictions', label: 'Predictions', icon: Brain },
  { to: '/digital-twin', label: 'Digital Twin', icon: Globe2 },
  { to: '/simulator', label: 'Scenario Simulator', icon: FlaskConical },
  { to: '/insights', label: 'Climate Insights', icon: Lightbulb },
  { to: '/data-sources', label: 'Data Sources', icon: Database },
  { to: '/about', label: 'About Project', icon: Info },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside animate={{ width: collapsed ? 72 : 260 }}
      className="fixed left-0 top-0 h-full z-40 glass-card rounded-none border-r border-white/5 flex flex-col"
      style={{ background: 'rgba(5, 8, 22, 0.95)' }}>
      <div className="p-4 border-b border-white/5 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-primary/10 shrink-0">
          <Satellite className="text-primary" size={22} />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-bold text-sm gradient-text">ClimateTwin India</h1>
            <p className="text-[10px] text-slate-500">ISRO Hackathon 2026</p>
          </div>
        )}
      </div>
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                isActive ? 'bg-primary/10 text-primary border border-primary/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}>
            <item.icon size={18} className="shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      <button onClick={() => setCollapsed(!collapsed)}
        className="p-3 border-t border-white/5 text-slate-400 hover:text-primary transition-colors flex items-center justify-center">
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </motion.aside>
  );
}
