import { useMemo } from 'react';

export default function ParticleBackground() {
  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: Math.random() * 3 + 1, duration: Math.random() * 10 + 8,
      delay: Math.random() * 5, color: ['#00E5FF', '#1E88E5', '#00FFB3'][i % 3],
    })), []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map(p => (
        <div key={p.id} className="particle animate-float" style={{
          left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size,
          background: p.color, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`,
        }} />
      ))}
    </div>
  );
}
