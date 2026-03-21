import TrackerGrid from '../components/tracker/TrackerGrid';
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard';
import AnimatedNumber from '../components/ui/AnimatedNumber';
import { useHabitContext } from '../context/HabitContext';

export default function DashboardPage() {
  const { loadDemoData, habits, globalStats } = useHabitContext();
  const activeHabits = habits.filter(h => !h.archivedAt);
  const hasHabits = activeHabits.length > 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero section */}
      {hasHabits && (
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              {getGreeting()}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              <AnimatedNumber value={globalStats.todayCompleted} className="font-semibold" /> of {globalStats.todayTotal} habits completed today
              {globalStats.todayRate === 100 && globalStats.todayTotal > 0 && (
                <span className="ml-1.5 text-emerald-600 font-semibold">
                  — Perfect day!
                </span>
              )}
            </p>
          </div>
          {globalStats.bestCurrentStreak.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 rounded-xl">
              <span className="text-base">&#128293;</span>
              <span className="text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums"><AnimatedNumber value={globalStats.bestCurrentStreak.length} />d streak</span>
            </div>
          )}
        </div>
      )}

      <TrackerGrid />

      {!hasHabits && (
        <div className="text-center animate-fadeIn">
          <button
            onClick={loadDemoData}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-indigo-500 underline underline-offset-4 decoration-dashed transition-colors"
          >
            Load demo data to explore
          </button>
        </div>
      )}

      <AnalyticsDashboard />
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
