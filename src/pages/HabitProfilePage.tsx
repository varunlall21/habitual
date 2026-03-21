import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { useHabitContext } from '../context/HabitContext';
import { format } from '../lib/dates';
import HabitStatsGrid from '../components/profile/HabitStatsGrid';
import HistoryCalendar from '../components/profile/HistoryCalendar';
import StreakTimeline from '../components/profile/StreakTimeline';
import DayOfWeekChart from '../components/profile/DayOfWeekChart';

export default function HabitProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getHabitById, getHabitStats, completions } = useHabitContext();

  const habit = id ? getHabitById(id) : undefined;
  if (!habit) return <Navigate to="/" replace />;

  const stats = getHabitStats(habit.id);
  if (!stats) return <Navigate to="/" replace />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: habit.color }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{habit.name}</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Tracking since {format(new Date(habit.createdAt), 'MMMM d, yyyy')} &middot; {stats.totalDaysTracked} days
            </p>
          </div>
        </div>

        {/* Quick stats in hero */}
        <div className="flex items-center gap-4">
          {stats.currentStreak > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 rounded-xl">
              <span className="text-sm">&#128293;</span>
              <span className="text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums">{stats.currentStreak}d</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-[#050505] border border-gray-100 dark:border-[#141414] rounded-xl">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300 tabular-nums">{Math.round(stats.allTimeRate)}%</span>
            <span className="text-[11px] text-gray-400 dark:text-gray-500">all-time</span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <HabitStatsGrid stats={stats} color={habit.color} />

      {/* History calendar */}
      <HistoryCalendar
        habitId={habit.id}
        habitColor={habit.color}
        createdAt={habit.createdAt}
        completions={completions}
      />

      {/* Charts side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StreakTimeline
          createdAt={habit.createdAt}
          habitColor={habit.color}
          completions={completions}
          habitId={habit.id}
        />
        <DayOfWeekChart rates={stats.dayOfWeekRates} habitColor={habit.color} />
      </div>
    </div>
  );
}
