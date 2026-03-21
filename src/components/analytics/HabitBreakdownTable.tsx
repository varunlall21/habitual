import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HabitBreakdownRow } from '../../types';

interface HabitBreakdownTableProps {
  data: HabitBreakdownRow[];
}

function RateBar({ rate, color }: { rate: number; color: string }) {
  const bg = rate >= 80 ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' :
             rate >= 50 ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400' :
             'bg-gray-50 dark:bg-[#050505] text-gray-500 dark:text-gray-400';

  return (
    <div className="flex items-center gap-2 justify-end">
      <div className="w-12 h-1.5 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden hidden sm:block">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${Math.max(rate, 2)}%`,
            backgroundColor: rate >= 80 ? '#22c55e' : rate >= 50 ? '#f59e0b' : '#d1d5db',
          }}
        />
      </div>
      <span className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md min-w-[38px] text-right ${bg}`}>
        {rate}%
      </span>
    </div>
  );
}

export default function HabitBreakdownTable({ data }: HabitBreakdownTableProps) {
  const navigate = useNavigate();
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  if (data.length === 0) return null;

  // Find the best performer
  const bestHabit = data.reduce((a, b) => (b.allTimeRate > a.allTimeRate ? b : a), data[0]);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3.5">
        <p className="card-label mb-0">Habit Breakdown</p>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">
          {data.length} habit{data.length !== 1 ? 's' : ''} tracked
        </p>
      </div>

      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              <th className="text-left pb-3 font-semibold pl-1">Habit</th>
              <th className="text-right pb-3 font-semibold px-2">Streak</th>
              <th className="text-right pb-3 font-semibold px-2">Best</th>
              <th className="text-right pb-3 font-semibold px-2">7 days</th>
              <th className="text-right pb-3 font-semibold px-2">30 days</th>
              <th className="text-right pb-3 font-semibold pl-2">All time</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const isHovered = hoveredRow === row.id;
              const isBest = row.id === bestHabit.id && data.length > 1;

              return (
                <tr
                  key={row.id}
                  className={`cursor-pointer transition-all duration-150 ${
                    isHovered ? 'bg-gray-50/80 dark:bg-white/[0.03]' : ''
                  } ${i < data.length - 1 ? 'border-b border-gray-50 dark:border-[#111111]' : ''}`}
                  onClick={() => navigate(`/habit/${row.id}`)}
                  onMouseEnter={() => setHoveredRow(row.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className="py-3 pl-1">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-3 h-3 rounded-md shrink-0 transition-transform duration-200 ${
                          isHovered ? 'scale-125' : ''
                        }`}
                        style={{ backgroundColor: row.color }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] text-gray-800 dark:text-gray-200 font-medium truncate">{row.name}</span>
                          {isBest && (
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-500/10 px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                              Top
                            </span>
                          )}
                        </div>
                        {/* Mini progress bar under name */}
                        <div className="w-16 h-1 rounded-full bg-gray-100 dark:bg-white/[0.06] mt-1 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(row.allTimeRate, 2)}%`,
                              backgroundColor: row.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="text-right py-3 px-2">
                    <div className="flex items-center justify-end gap-1">
                      {row.currentStreak > 0 && (
                        <span className="text-[10px]">&#128293;</span>
                      )}
                      <span className={`text-[13px] font-bold tabular-nums ${
                        row.currentStreak > 0 ? 'text-amber-600' : 'text-gray-400 dark:text-gray-500'
                      }`}>
                        {row.currentStreak}d
                      </span>
                    </div>
                  </td>
                  <td className="text-right py-3 px-2">
                    <span className="text-[13px] text-gray-500 dark:text-gray-400 tabular-nums font-medium">{row.bestStreak}d</span>
                  </td>
                  <td className="text-right py-3 px-2"><RateBar rate={row.last7DayRate} color={row.color} /></td>
                  <td className="text-right py-3 px-2"><RateBar rate={row.last30DayRate} color={row.color} /></td>
                  <td className="text-right py-3 pl-2"><RateBar rate={row.allTimeRate} color={row.color} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#141414] flex items-center justify-between">
        <div className="flex items-center gap-4 text-[11px] text-gray-400 dark:text-gray-500">
          <span>
            Avg all-time: <span className="font-bold text-gray-600 dark:text-gray-400 tabular-nums">
              {Math.round(data.reduce((s, d) => s + d.allTimeRate, 0) / data.length)}%
            </span>
          </span>
          <span>
            Active streaks: <span className="font-bold text-amber-600 tabular-nums">
              {data.filter(d => d.currentStreak > 0).length}
            </span>
          </span>
        </div>
        <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Click a row for details →</span>
      </div>
    </div>
  );
}
