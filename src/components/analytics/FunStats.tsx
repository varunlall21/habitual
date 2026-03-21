import { useMemo, useState } from 'react';
import { GlobalStats, HabitBreakdownRow, TrendPoint } from '../../types';
import AnimatedNumber from '../ui/AnimatedNumber';

interface FunStatsProps {
  globalStats: GlobalStats;
  habitBreakdown: HabitBreakdownRow[];
  weeklyTrend: TrendPoint[];
  monthlyTrend: TrendPoint[];
  totalCompletions: number;
  totalDaysTracked: number;
}

interface StatCard {
  label: string;
  value: string;
  detail: string;
}

export default function FunStats({ globalStats, habitBreakdown, weeklyTrend, monthlyTrend, totalCompletions, totalDaysTracked }: FunStatsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const stats = useMemo<StatCard[]>(() => {
    const s: StatCard[] = [];

    s.push({
      label: 'Completions',
      value: totalCompletions.toLocaleString(),
      detail: 'total check-offs',
    });

    s.push({
      label: 'Days Tracked',
      value: String(totalDaysTracked),
      detail: totalDaysTracked >= 30 ? `~${Math.floor(totalDaysTracked / 30)} months` : `${totalDaysTracked} days`,
    });

    if (weeklyTrend.length > 0) {
      const bestWeek = weeklyTrend.reduce((a, b) => (b.rate > a.rate ? b : a), weeklyTrend[0]);
      s.push({
        label: 'Best Week',
        value: `${bestWeek.rate}%`,
        detail: `week of ${bestWeek.label}`,
      });
    }

    const perfectHabits = habitBreakdown.filter(h => h.last7DayRate === 100);
    if (perfectHabits.length > 0) {
      s.push({
        label: 'Perfect This Week',
        value: String(perfectHabits.length),
        detail: perfectHabits.map(h => h.name).join(', '),
      });
    } else {
      const avgRate = habitBreakdown.length > 0
        ? Math.round(habitBreakdown.reduce((a, b) => a + b.allTimeRate, 0) / habitBreakdown.length)
        : 0;
      s.push({
        label: 'Avg Rate',
        value: `${avgRate}%`,
        detail: 'all-time average',
      });
    }

    if (globalStats.bestCurrentStreak.length > 0) {
      s.push({
        label: 'Active Streak',
        value: `${globalStats.bestCurrentStreak.length}d`,
        detail: globalStats.bestCurrentStreak.habitName,
      });
    }

    if (monthlyTrend.length >= 2) {
      const latest = monthlyTrend[monthlyTrend.length - 1];
      const prev = monthlyTrend[monthlyTrend.length - 2];
      const diff = latest.rate - prev.rate;
      s.push({
        label: 'Momentum',
        value: `${diff >= 0 ? '+' : ''}${diff}%`,
        detail: 'vs last month',
      });
    }

    return s.slice(0, 6);
  }, [globalStats, habitBreakdown, weeklyTrend, monthlyTrend, totalCompletions, totalDaysTracked]);

  return (
    <div className="card p-5">
      <p className="card-label">Quick Stats</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl transition-all duration-150 cursor-default ${
              hoveredIdx === idx
                ? 'bg-gray-50 dark:bg-[#050505] shadow-sm'
                : 'bg-gray-50/40 dark:bg-white/[0.02]'
            }`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider mb-1.5">{stat.label}</p>
            <p className="text-lg font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none mb-1">
              {stat.value}
            </p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium leading-snug truncate">
              {stat.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
