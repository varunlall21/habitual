import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AnimatedNumber from '../ui/AnimatedNumber';

interface ConsistencyScoreProps {
  score: number;
}

export default function ConsistencyScore({ score }: ConsistencyScoreProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [hovered, setHovered] = useState(false);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return '#22c55e';
    if (s >= 60) return '#eab308';
    if (s >= 40) return '#f97316';
    return '#ef4444';
  };

  const getLabel = (s: number) => {
    if (s >= 80) return 'Excellent';
    if (s >= 60) return 'Good';
    if (s >= 40) return 'Building';
    return 'Starting';
  };

  const color = getColor(score);

  return (
    <div
      className="card p-5 flex flex-col items-center justify-center cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <p className="card-label">Consistency Score</p>
      <div className="relative w-28 h-28">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke={isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6'} strokeWidth="6" />
          <circle
            cx="50" cy="50" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatedNumber value={score} className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none" />
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-0.5">/ 100</span>
        </div>
      </div>

      <p className="text-xs font-semibold mt-3" style={{ color }}>
        {getLabel(score)}
      </p>

      {/* Criteria breakdown on hover */}
      <div className={`w-full overflow-hidden transition-all duration-200 ${hovered ? 'max-h-40 opacity-100 mt-3' : 'max-h-0 opacity-0'}`}>
        <div className="pt-3 border-t border-gray-100 dark:border-[#141414] space-y-1.5">
          {[
            { label: '30-day rate', weight: '40%' },
            { label: '7-day rate', weight: '25%' },
            { label: 'Streak health', weight: '20%' },
            { label: 'Weekly trend', weight: '15%' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{item.label}</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 tabular-nums">{item.weight}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
