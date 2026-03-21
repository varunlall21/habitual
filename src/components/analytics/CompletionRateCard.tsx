import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AnimatedNumber from '../ui/AnimatedNumber';

interface CompletionRateCardProps {
  todayRate: number;
  todayCompleted: number;
  todayTotal: number;
  weekRate: number;
  monthRate: number;
}

function MiniRing({ rate, color, size = 40, strokeWidth = 4 }: { rate: number; color: string; size?: number; strokeWidth?: number }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (rate / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6'} strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

export default function CompletionRateCard({ todayRate, todayCompleted, todayTotal, weekRate, monthRate }: CompletionRateCardProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const items = [
    {
      label: 'Today',
      rate: todayRate,
      detail: `${todayCompleted}/${todayTotal}`,
      color: '#6366f1',
      gradient: 'from-indigo-500 to-indigo-600',
      bg: 'bg-indigo-50/60 dark:bg-indigo-500/10',
    },
    {
      label: 'This Week',
      rate: weekRate,
      color: '#8b5cf6',
      gradient: 'from-violet-500 to-violet-600',
      bg: 'bg-violet-50/60 dark:bg-violet-500/10',
    },
    {
      label: 'This Month',
      rate: monthRate,
      color: '#a78bfa',
      gradient: 'from-purple-400 to-purple-500',
      bg: 'bg-purple-50/60 dark:bg-purple-500/10',
    },
  ];

  return (
    <div className="card p-5">
      <p className="card-label">Completion Rates</p>
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.label}
              className={`flex items-center gap-3 p-2 -mx-2 rounded-xl transition-all duration-200 cursor-default ${
                isHovered ? item.bg : ''
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div className={`relative transition-transform duration-200 ${isHovered ? 'scale-110' : ''}`}>
                <MiniRing rate={item.rate} color={item.color} />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold tabular-nums text-gray-600 dark:text-gray-400">
                  <AnimatedNumber value={Math.round(item.rate)} />
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold">{item.label}</p>
                  {item.detail && (
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 tabular-nums font-medium bg-gray-50 dark:bg-[#111111] px-1.5 py-0.5 rounded-md">
                      {item.detail}
                    </span>
                  )}
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.gradient} transition-all duration-700 ease-out`}
                    style={{ width: `${Math.max(item.rate, 1)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
