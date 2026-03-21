import { HabitStats } from '../../types';

interface HabitStatsGridProps {
  stats: HabitStats;
  color: string;
}

export default function HabitStatsGrid({ stats, color }: HabitStatsGridProps) {
  const avgPerWeek = stats.totalDaysTracked > 0
    ? (stats.totalCompletions / (stats.totalDaysTracked / 7)).toFixed(1)
    : '0';

  const items = [
    {
      label: 'Current Streak',
      value: stats.currentStreak,
      unit: 'days',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" /></svg>
      ),
    },
    {
      label: 'Best Streak',
      value: stats.bestStreak,
      unit: 'days',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round"><path d="M6 18L18 6M6 6l12 12" /></svg>
      ),
    },
    {
      label: 'Total Done',
      value: stats.totalCompletions,
      unit: '',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
      ),
    },
    {
      label: 'Completion Rate',
      value: `${Math.round(stats.allTimeRate)}`,
      unit: '%',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
      ),
    },
    {
      label: 'Days Tracked',
      value: stats.totalDaysTracked,
      unit: '',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
      ),
    },
    {
      label: 'Avg / Week',
      value: avgPerWeek,
      unit: '',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 stagger-children">
      {items.map(item => (
        <div key={item.label} className="card p-4 text-center group hover:translate-y-[-2px]">
          <div className="w-8 h-8 rounded-xl bg-gray-50 dark:bg-[#050505] flex items-center justify-center mx-auto mb-2.5 group-hover:bg-gray-100 dark:group-hover:bg-white/5 transition-colors">
            {item.icon}
          </div>
          <p className="text-xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none">
            {item.value}{item.unit && <span className="text-sm font-semibold text-gray-400 dark:text-gray-500 ml-0.5">{item.unit}</span>}
          </p>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold mt-1.5">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
