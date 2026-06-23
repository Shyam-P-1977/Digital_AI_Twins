interface RiskGaugeProps {
  score: number;
  label?: string;
  size?: number;
}

function getColor(score: number) {
  if (score <= 30) return '#00FFB3';
  if (score <= 60) return '#FFB800';
  return '#FF4757';
}

function getClass(score: number) {
  if (score <= 30) return 'Low';
  if (score <= 60) return 'Medium';
  return 'High';
}

export default function RiskGauge({ score, label = 'Climate Risk', size = 140 }: RiskGaugeProps) {
  const color = getColor(score);
  const radius = (size - 20) / 2;
  const circumference = Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
        <path d={`M 10 ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2}`}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" strokeLinecap="round" />
        <path d={`M 10 ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2}`}
          fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }} />
        <text x={size / 2} y={size / 2 - 5} textAnchor="middle" fill="white" fontSize="24" fontWeight="bold">{score}</text>
        <text x={size / 2} y={size / 2 + 15} textAnchor="middle" fill={color} fontSize="11">{getClass(score)}</text>
      </svg>
      <p className="text-slate-400 text-xs mt-1">{label}</p>
    </div>
  );
}
