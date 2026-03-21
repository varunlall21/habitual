import { useMemo } from 'react';
import { useHabitContext } from '../../context/HabitContext';
import ConsistencyScore from './ConsistencyScore';
import StreakCard from './StreakCard';
import CompletionRateCard from './CompletionRateCard';
import WeeklyTrendChart from './WeeklyTrendChart';
import MonthlyTrendChart from './MonthlyTrendChart';
import BestDayChart from './BestDayChart';
import FunStats from './FunStats';
import HeatMap from './HeatMap';
import HabitBreakdownTable from './HabitBreakdownTable';
import { parseDateKey } from '../../lib/dates';

export default function AnalyticsDashboard() {
  const { habits, completions, globalStats, weeklyTrend, monthlyTrend, getHeatmapData, habitBreakdown, dayOfWeekRates } = useHabitContext();

  const activeHabits = habits.filter(h => !h.archivedAt);

  const { totalCompletions, totalDaysTracked } = useMemo(() => {
    let completionCount = 0;
    for (const key in completions) {
      if (completions[key]) completionCount++;
    }

    let earliest = new Date();
    for (const h of activeHabits) {
      const created = parseDateKey(h.createdAt);
      if (created < earliest) earliest = created;
    }
    const today = new Date();
    const days = Math.max(1, Math.floor((today.getTime() - earliest.getTime()) / (1000 * 60 * 60 * 24)) + 1);

    return { totalCompletions: completionCount, totalDaysTracked: days };
  }, [completions, activeHabits]);

  if (activeHabits.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5 stagger-children">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 rounded-full bg-indigo-600" />
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wide">Analytics</h2>
        </div>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
          Tracking {activeHabits.length} habit{activeHabits.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Top row: Score, Streaks, Rates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ConsistencyScore score={globalStats.consistencyScore} />
        <StreakCard
          currentStreak={globalStats.bestCurrentStreak}
          bestStreak={globalStats.bestAllTimeStreak}
        />
        <CompletionRateCard
          todayRate={globalStats.todayRate}
          todayCompleted={globalStats.todayCompleted}
          todayTotal={globalStats.todayTotal}
          weekRate={globalStats.weekRate}
          monthRate={globalStats.monthRate}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <WeeklyTrendChart data={weeklyTrend} />
        <MonthlyTrendChart data={monthlyTrend} />
      </div>

      {/* Best day + Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BestDayChart data={dayOfWeekRates} />
        <FunStats
          globalStats={globalStats}
          habitBreakdown={habitBreakdown}
          weeklyTrend={weeklyTrend}
          monthlyTrend={monthlyTrend}
          totalCompletions={totalCompletions}
          totalDaysTracked={totalDaysTracked}
        />
      </div>

      {/* Heatmap */}
      <HeatMap getHeatmapData={getHeatmapData} />

      {/* Breakdown table */}
      <HabitBreakdownTable data={habitBreakdown} />
    </div>
  );
}
