import { useState } from 'react';
import AnimatedNumber from '../ui/AnimatedNumber';

interface DayData {
  day: string;
  rate: number;
  count: number;
  total: number;
}

interface BestDayChartProps {
  data: DayData[];
}

const FULL_NAMES: Record<string, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday',
};

export default function BestDayChart({ data }: BestDayChartProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  if (data.length === 0) return null;

  const maxRate = Math.max(...data.map(d => d.rate), 1);
  const best = data.reduce((a, b) => (b.rate > a.rate ? b : a), data[0]);
  const worst = data.reduce((a, b) => (b.rate < a.rate && b.total > 0 ? b : a), data[0]);

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="card-label mb-1">Best Days</p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-gray-700 dark:text-gray-300">{FULL_NAMES[best.day]}</span> is your strongest
          </p>
        </div>
        <span className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums bg-gray-50 dark:bg-[#111111] px-2.5 py-1 rounded-lg">
          <AnimatedNumber value={best.rate} suffix="%" />
        </span>
      </div>

      <div className="space-y-1.5">
        {data.map(d => {
          const isHovered = hoveredDay === d.day;
          const isBest = d.day === best.day;

          return (
            <div
              key={d.day}
              className={`flex items-center gap-2.5 py-1 px-1.5 -mx-1.5 rounded-lg transition-all duration-150 cursor-default ${
                isHovered ? 'bg-gray-50/80 dark:bg-white/[0.03]' : ''
              }`}
              onMouseEnter={() => setHoveredDay(d.day)}
              onMouseLeave={() => setHoveredDay(null)}
            >
              <span className={`text-[11px] font-semibold w-8 shrink-0 ${
                isBest ? 'text-indigo-600' : 'text-gray-500 dark:text-gray-400'
              }`}>
                {d.day}
              </span>

              <div className="flex-1">
                <div className="w-full h-5 rounded-md bg-gray-50 dark:bg-[#111111] overflow-hidden">
                  <div
                    className="h-full rounded-md transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max((d.rate / maxRate) * 100, 3)}%`,
                      backgroundColor: isBest ? '#6366f1' : '#d1d5db',
                      opacity: isHovered ? 1 : 0.75,
                    }}
                  />
                </div>
              </div>

              <span className={`text-[11px] font-bold tabular-nums w-9 text-right shrink-0 ${
                isBest ? 'text-indigo-600' : 'text-gray-500 dark:text-gray-400'
              }`}>
                {d.rate}%
              </span>

              <span className={`text-[10px] text-gray-400 dark:text-gray-500 tabular-nums font-medium w-10 text-right shrink-0 transition-opacity duration-150 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}>
                {d.count}/{d.total}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#141414]">
        <p className="text-[10px] text-gray-400 dark:text-gray-500">
          {best.rate - worst.rate > 30
            ? `${best.rate - worst.rate}% gap between best and worst day`
            : best.rate - worst.rate < 10
            ? 'Consistent across all days'
            : `Strongest on ${FULL_NAMES[best.day]}s`
          }
        </p>
      </div>
    </div>
  );
}
