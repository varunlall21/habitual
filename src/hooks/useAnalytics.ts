import { useMemo, useCallback } from 'react';
import { Habit, HabitStats, GlobalStats, HeatmapCell, TrendPoint, HabitBreakdownRow } from '../types';
import {
  computeHabitStats,
  computeGlobalStats,
  computeHeatmapData,
  computeWeeklyTrend,
  computeMonthlyTrend,
  computeHabitBreakdown,
  computeGlobalDayOfWeekRates,
} from '../lib/analytics';

export function useAnalytics(habits: Habit[], completions: Record<string, boolean>, restDays: Record<string, boolean> = {}) {
  const globalStats = useMemo<GlobalStats>(
    () => computeGlobalStats(habits, completions, restDays),
    [habits, completions, restDays]
  );

  const weeklyTrend = useMemo<TrendPoint[]>(
    () => computeWeeklyTrend(habits, completions, restDays),
    [habits, completions, restDays]
  );

  const monthlyTrend = useMemo<TrendPoint[]>(
    () => computeMonthlyTrend(habits, completions, restDays),
    [habits, completions, restDays]
  );

  const habitBreakdown = useMemo<HabitBreakdownRow[]>(
    () => computeHabitBreakdown(habits, completions, restDays),
    [habits, completions, restDays]
  );

  const dayOfWeekRates = useMemo(
    () => computeGlobalDayOfWeekRates(habits, completions, restDays),
    [habits, completions, restDays]
  );

  const getHeatmapData = useCallback(
    (startDate?: Date, endDate?: Date): HeatmapCell[] => {
      return computeHeatmapData(habits, completions, restDays, startDate, endDate);
    },
    [habits, completions, restDays]
  );

  const getHabitStats = useMemo(() => {
    const cache: Record<string, HabitStats> = {};
    return (habitId: string): HabitStats | null => {
      if (cache[habitId]) return cache[habitId];
      const habit = habits.find(h => h.id === habitId);
      if (!habit) return null;
      cache[habitId] = computeHabitStats(completions, habit, restDays);
      return cache[habitId];
    };
  }, [habits, completions, restDays]);

  return {
    globalStats,
    weeklyTrend,
    monthlyTrend,
    habitBreakdown,
    dayOfWeekRates,
    getHeatmapData,
    getHabitStats,
  };
}
