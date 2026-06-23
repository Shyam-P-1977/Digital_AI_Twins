import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Satellite, Thermometer, CloudRain, Target, MapPin, Globe2 } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';

const stats = [
  { label: 'Temperature Grids', value: '408', icon: Thermometer },
  { label: 'Rainfall Observations', value: '204', icon: CloudRain },
  { label: 'Prediction Accuracy', value: '87.5%', icon: Target },
  { label: 'Regions Covered', value: '17', icon: MapPin },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <ParticleBackground />
      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
              <Satellite className="text-primary" size={24} />
            </div>
            <div>
              <h2 className="font-bold gradient-text text-lg">ClimateTwin India</h2>
              <p className="text-[11px] text-slate-500">Bharatiya Antariksh Hackathon 2026</p>
            </div>
          </div>
          <Link to="/dashboard" className="text-sm text-slate-400 hover:text-primary transition-colors">Enter Platform →</Link>
        </header>
        <div className="flex-1 flex items-center px-8 pb-16">
          <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs mb-6">
                <span className="live-dot w-2 h-2 rounded-full bg-accent inline-block" />
                AI-Powered Climate Intelligence Platform
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                <span className="gradient-text">AI-Powered Digital Twin</span><br />
                <span className="text-white">of India's Climate</span>
              </h1>
              <p className="text-slate-400 text-lg mb-8 max-w-xl leading-relaxed">
                A dynamic virtual replica of India's climate system powered by AI, satellite observations, and meteorological intelligence.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/digital-twin" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-background font-semibold hover:opacity-90 transition-opacity">
                  Explore Digital Twin <ArrowRight size={18} />
                </Link>
                <Link to="/predictions" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-primary/30 text-primary hover:bg-primary/10 transition-colors">
                  View Forecasts
                </Link>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative hidden lg:block">
              <div className="glass-card p-8 relative">
                <Globe2 size={120} className="text-primary/30 mx-auto mb-4 animate-float" />
                <div className="grid grid-cols-2 gap-3">
                  {['Pune', 'Mumbai', 'Chennai', 'Bengaluru'].map((city, i) => (
                    <motion.div key={city} animate={{ y: [0, -5, 0] }} transition={{ duration: 2 + i * 0.3, repeat: Infinity }} className="glass-card p-3 text-center text-sm">
                      <span className="text-primary font-medium">{city}</span>
                      <p className="text-xs text-slate-500 mt-1">Monitoring Active</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="px-8 pb-12">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }} className="glass-card p-5 text-center">
                <stat.icon className="mx-auto mb-2 text-primary" size={24} />
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
