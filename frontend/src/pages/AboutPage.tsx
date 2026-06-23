import { motion } from 'framer-motion';
import { Satellite, Brain, Globe2, FlaskConical, Target, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import { climateApi } from '../services/api';
import type { PipelineInfo } from '../types/climate';

const CRITERIA = [
  'Problem Understanding & Clarity', 'Data Usage & Pre-processing', 'Model Development & Technical Approach',
  'Prediction Performance & Validation', 'Digital Twin Concept Implementation', 'Visualization & User Interface',
  'Innovation & Creativity', 'Presentation & Communication',
];

const FLOW = [
  { icon: Globe2, label: 'Current Climate', desc: 'Real-time monitoring' },
  { icon: Brain, label: 'AI Prediction', desc: 'T+1, T+3, T+7 forecasts' },
  { icon: Satellite, label: 'Digital Twin', desc: 'Dynamic climate replica' },
  { icon: FlaskConical, label: 'What-If Simulation', desc: 'Scenario modeling' },
];

export default function AboutPage() {
  const [pipeline, setPipeline] = useState<PipelineInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    climateApi.getPipeline().then(setPipeline).catch(() => null).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2"><Satellite className="text-primary" size={24} /><span className="text-xs text-primary">Bharatiya Antariksh Hackathon 2026</span></div>
        <h1 className="text-3xl font-bold gradient-text">About ClimateTwin India</h1>
        <p className="text-slate-400 mt-1">PS-5: AI-Powered Digital Twin of India's Climate</p>
      </motion.div>
      <div className="glass-card p-8 mb-8">
        <h2 className="text-xl font-semibold text-white mb-4">Project Overview</h2>
        <p className="text-slate-400 leading-relaxed mb-4">
          ClimateTwin India integrates IMD meteorological data and INSAT satellite observations with XGBoost machine learning
          to create a dynamic virtual replica of India's climate — representing current state, predicting future conditions, and enabling scenario simulations.
        </p>
        <p className="text-slate-400 leading-relaxed">Pilot: Maharashtra (Pune, Mumbai, Nashik, Nagpur, Kolhapur) with Karnataka, Kerala, and Tamil Nadu.</p>
      </div>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {FLOW.map((step, i) => (
          <motion.div key={step.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 text-center">
            <step.icon className="mx-auto mb-3 text-primary" size={28} />
            <h3 className="text-white font-semibold text-sm">{step.label}</h3>
            <p className="text-xs text-slate-500 mt-1">{step.desc}</p>
          </motion.div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Target size={18} className="text-accent" /> ISRO Evaluation Criteria</h2>
          <div className="space-y-2">{CRITERIA.map(c => (
            <div key={c} className="flex items-center gap-2 text-sm"><CheckCircle2 size={16} className="text-accent shrink-0" /><span className="text-slate-300">{c}</span></div>
          ))}</div>
        </div>
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">AI Pipeline</h2>
          {loading ? <LoadingSpinner /> : (
            <div className="space-y-3">{(pipeline?.stages || []).map((stage, i) => (
              <div key={stage.name} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${stage.status === 'active' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'}`}>{i+1}</div>
                <div><p className="text-white text-sm font-medium">{stage.name}</p><p className="text-[11px] text-slate-500">{stage.description}</p></div>
              </div>
            ))}</div>
          )}
        </div>
      </div>
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Tech Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            { cat: 'Frontend', items: ['React', 'TypeScript', 'Tailwind', 'Framer Motion', 'Recharts', 'React Leaflet'] },
            { cat: 'Backend', items: ['FastAPI', 'Python', 'MongoDB'] },
            { cat: 'AI/ML', items: ['XGBoost', 'Scikit-learn', 'TensorFlow-ready'] },
            { cat: 'Deploy', items: ['Vercel', 'Render', 'MongoDB Atlas'] },
          ].map(g => (
            <div key={g.cat}><p className="text-primary font-semibold mb-2">{g.cat}</p><ul className="space-y-1">{g.items.map(i => <li key={i} className="text-slate-400 text-xs">{i}</li>)}</ul></div>
          ))}
        </div>
      </div>
    </div>
  );
}
