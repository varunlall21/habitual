import { Habit, HabitStats, GlobalStats, HeatmapCell, TrendPoint, HabitBreakdownRow } from '../types';
import { formatDateKey, parseDateKey, getDayOfWeekISO, daysBetween, getDaysInRange, startOfISOWeek, endOfISOWeek, startOfMonth, endOfMonth, subWeeks, format, eachDayOfInterval, addWeeks } from './dates';

function getCompletionKey(habitId: string, date: string): string {
  return `${habitId}:${date}`;
}

function isCompleted(completions: Record<string, boolean>, habitId: string, date: string): boolean {
  return completions[getCompletionKey(habitId, date)] === true;
}

function isRest(restDays: Record<string, boolean>, habitId: string, date: string): boolean {
  return restDays[getCompletionKey(habitId, date)] === true;
}

export function computeCurrentStreak(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {}
): number {
  const today = new Date();
  let streak = 0;
  let current = new Date(today);

  // If today is not completed (and not a rest day), start from yesterday
  const todayKey = formatDateKey(today);
  if (!isCompleted(completions, habitId, todayKey) && !isRest(restDays, habitId, todayKey)) {
    current.setDate(current.getDate() - 1);
  }

  const created = parseDateKey(createdAt);
  while (current >= created) {
    const key = formatDateKey(current);
    if (isCompleted(completions, habitId, key)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else if (isRest(restDays, habitId, key)) {
      // Rest day: skip without breaking or extending streak
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function computeBestStreak(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {}
): number {
  const today = new Date();
  const created = parseDateKey(createdAt);
  const days = getDaysInRange(created, today);

  let best = 0;
  let current = 0;

  for (const day of days) {
    const dateKey = formatDateKey(day);
    if (isCompleted(completions, habitId, dateKey)) {
      current++;
      best = Math.max(best, current);
    } else if (isRest(restDays, habitId, dateKey)) {
      // Rest day: skip, don't reset streak
    } else {
      current = 0;
    }
  }

  return best;
}

export function computeStreakHistory(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {}
): { start: string; end: string; length: number }[] {
  const today = new Date();
  const created = parseDateKey(createdAt);
  const days = getDaysInRange(created, today);

  const streaks: { start: string; end: string; length: number }[] = [];
  let streakStart: string | null = null;
  let streakLength = 0;
  let lastCompletedKey: string | null = null;

  for (const day of days) {
    const dateKey = formatDateKey(day);
    if (isCompleted(completions, habitId, dateKey)) {
      if (!streakStart) streakStart = dateKey;
      streakLength++;
      lastCompletedKey = dateKey;
    } else if (isRest(restDays, habitId, dateKey)) {
      // Rest day: skip, streak continues through it
    } else {
      if (streakStart && streakLength > 0) {
        streaks.push({ start: streakStart, end: lastCompletedKey || streakStart, length: streakLength });
      }
      streakStart = null;
      streakLength = 0;
      lastCompletedKey = null;
    }
  }

  if (streakStart && streakLength > 0) {
    streaks.push({ start: streakStart, end: lastCompletedKey || formatDateKey(today), length: streakLength });
  }

  return streaks;
}

export function computeCompletionRate(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {},
  lastNDays?: number
): number {
  const today = new Date();
  let start: Date;

  if (lastNDays) {
    start = new Date(today);
    start.setDate(start.getDate() - lastNDays + 1);
    const created = parseDateKey(createdAt);
    if (start < created) start = created;
  } else {
    start = parseDateKey(createdAt);
  }

  const days = getDaysInRange(start, today);
  if (days.length === 0) return 0;

  let completed = 0;
  let trackable = 0;
  for (const day of days) {
    const dateKey = formatDateKey(day);
    if (isRest(restDays, habitId, dateKey)) continue;
    trackable++;
    if (isCompleted(completions, habitId, dateKey)) {
      completed++;
    }
  }

  return trackable > 0 ? (completed / trackable) * 100 : 0;
}

export function computeDayOfWeekRates(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {}
): number[] {
  const today = new Date();
  const created = parseDateKey(createdAt);
  const days = getDaysInRange(created, today);

  const counts = [0, 0, 0, 0, 0, 0, 0]; // Mon-Sun
  const totals = [0, 0, 0, 0, 0, 0, 0];

  for (const day of days) {
    const dateKey = formatDateKey(day);
    if (isRest(restDays, habitId, dateKey)) continue;
    const dow = getDayOfWeekISO(day);
    totals[dow]++;
    if (isCompleted(completions, habitId, dateKey)) {
      counts[dow]++;
    }
  }

  return totals.map((t, i) => (t > 0 ? (counts[i] / t) * 100 : 0));
}

export function computeWeeklyCompletions(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {},
  numWeeks: number = 8
): { week: string; count: number; total: number; rate: number }[] {
  const today = new Date();
  const result: { week: string; count: number; total: number; rate: number }[] = [];

  for (let i = numWeeks - 1; i >= 0; i--) {
    const weekDate = subWeeks(today, i);
    const weekStart = startOfISOWeek(weekDate);
    const weekEnd = endOfISOWeek(weekDate);
    const created = parseDateKey(createdAt);

    const days = getDaysInRange(
      weekStart < created ? created : weekStart,
      weekEnd > today ? today : weekEnd
    );

    let count = 0;
    let trackable = 0;
    for (const day of days) {
      const dateKey = formatDateKey(day);
      if (isRest(restDays, habitId, dateKey)) continue;
      trackable++;
      if (isCompleted(completions, habitId, dateKey)) count++;
    }

    result.push({
      week: format(weekStart, 'MMM d'),
      count,
      total: trackable,
      rate: trackable > 0 ? (count / trackable) * 100 : 0,
    });
  }

  return result;
}

export function computeMonthlyCompletions(
  completions: Record<string, boolean>,
  habitId: string,
  createdAt: string,
  restDays: Record<string, boolean> = {},
  numMonths: number = 6
): { month: string; count: number; total: number; rate: number }[] {
  const today = new Date();
  const result: { month: string; count: number; total: number; rate: number }[] = [];

  for (let i = numMonths - 1; i >= 0; i--) {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const mStart = startOfMonth(monthDate);
    const mEnd = endOfMonth(monthDate);
    const created = parseDateKey(createdAt);

    const rangeStart = mStart < created ? created : mStart;
    const rangeEnd = mEnd > today ? today : mEnd;

    if (rangeStart > rangeEnd) {
      result.push({ month: format(mStart, 'MMM'), count: 0, total: 0, rate: 0 });
      continue;
    }

    const days = getDaysInRange(rangeStart, rangeEnd);
    let count = 0;
    let trackable = 0;
    for (const day of days) {
      const dateKey = formatDateKey(day);
      if (isRest(restDays, habitId, dateKey)) continue;
      trackable++;
      if (isCompleted(completions, habitId, dateKey)) count++;
    }

    result.push({
      month: format(mStart, 'MMM'),
      count,
      total: trackable,
      rate: trackable > 0 ? (count / trackable) * 100 : 0,
    });
  }

  return result;
}

export function computeHabitStats(
  completions: Record<string, boolean>,
  habit: Habit,
  restDays: Record<string, boolean> = {}
): HabitStats {
  const { id, createdAt } = habit;
  const today = new Date();
  const created = parseDateKey(createdAt);
  const days = getDaysInRange(created, today);

  let totalCompletions = 0;
  let totalRest = 0;
  for (const day of days) {
    const dateKey = formatDateKey(day);
    if (isRest(restDays, id, dateKey)) {
      totalRest++;
    } else if (isCompleted(completions, id, dateKey)) {
      totalCompletions++;
    }
  }

  return {
    currentStreak: computeCurrentStreak(completions, id, createdAt, restDays),
    bestStreak: computeBestStreak(completions, id, createdAt, restDays),
    totalCompletions,
    totalDaysTracked: days.length - totalRest,
    allTimeRate: computeCompletionRate(completions, id, createdAt, restDays),
    last7DayRate: computeCompletionRate(completions, id, createdAt, restDays, 7),
    last30DayRate: computeCompletionRate(completions, id, createdAt, restDays, 30),
    dayOfWeekRates: computeDayOfWeekRates(completions, id, createdAt, restDays),
    weeklyCompletions: computeWeeklyCompletions(completions, id, createdAt, restDays),
    monthlyCompletions: computeMonthlyCompletions(completions, id, createdAt, restDays),
    streakHistory: computeStreakHistory(completions, id, createdAt, restDays),
  };
}

export function computeGlobalStats(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {}
): GlobalStats {
  const activeHabits = habits.filter(h => !h.archivedAt);
  const today = formatDateKey(new Date());

  // Today's rate
  let todayCompleted = 0;
  let todayTotal = 0;
  for (const h of activeHabits) {
    if (isRest(restDays, h.id, today)) continue;
    todayTotal++;
    if (isCompleted(completions, h.id, today)) todayCompleted++;
  }
  const todayRate = todayTotal > 0 ? (todayCompleted / todayTotal) * 100 : 0;

  // Week rate
  const now = new Date();
  const weekStart = startOfISOWeek(now);
  const weekDays = getDaysInRange(weekStart, now);
  let weekCount = 0;
  let weekTotal = 0;
  for (const day of weekDays) {
    const dateKey = formatDateKey(day);
    for (const h of activeHabits) {
      if (parseDateKey(h.createdAt) <= day) {
        if (isRest(restDays, h.id, dateKey)) continue;
        weekTotal++;
        if (isCompleted(completions, h.id, dateKey)) weekCount++;
      }
    }
  }
  const weekRate = weekTotal > 0 ? (weekCount / weekTotal) * 100 : 0;

  // Month rate
  const monthStart = startOfMonth(now);
  const monthDays = getDaysInRange(monthStart, now);
  let monthCount = 0;
  let monthTotal = 0;
  for (const day of monthDays) {
    const dateKey = formatDateKey(day);
    for (const h of activeHabits) {
      if (parseDateKey(h.createdAt) <= day) {
        if (isRest(restDays, h.id, dateKey)) continue;
        monthTotal++;
        if (isCompleted(completions, h.id, dateKey)) monthCount++;
      }
    }
  }
  const monthRate = monthTotal > 0 ? (monthCount / monthTotal) * 100 : 0;

  // Best streaks
  let bestCurrent = { habitName: '', length: 0 };
  let bestAllTime = { habitName: '', length: 0 };
  for (const h of activeHabits) {
    const cs = computeCurrentStreak(completions, h.id, h.createdAt, restDays);
    const bs = computeBestStreak(completions, h.id, h.createdAt, restDays);
    if (cs > bestCurrent.length) bestCurrent = { habitName: h.name, length: cs };
    if (bs > bestAllTime.length) bestAllTime = { habitName: h.name, length: bs };
  }

  // Consistency score
  const last30Rates = activeHabits.map(h => computeCompletionRate(completions, h.id, h.createdAt, restDays, 30));
  const avg30Rate = last30Rates.length > 0 ? last30Rates.reduce((a, b) => a + b, 0) / last30Rates.length : 0;

  const last7Rates = activeHabits.map(h => computeCompletionRate(completions, h.id, h.createdAt, restDays, 7));
  const avg7Rate = last7Rates.length > 0 ? last7Rates.reduce((a, b) => a + b, 0) / last7Rates.length : 0;

  const allCurrentStreaks = activeHabits.map(h => computeCurrentStreak(completions, h.id, h.createdAt, restDays));
  const avgStreak = allCurrentStreaks.length > 0 ? allCurrentStreaks.reduce((a, b) => a + b, 0) / allCurrentStreaks.length : 0;
  const streakHealth = Math.min(avgStreak / 14, 1) * 100;

  const lastWeekStart = subWeeks(weekStart, 1);
  const lastWeekEnd = new Date(weekStart);
  lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);
  let lwCount = 0, lwTotal = 0;
  if (lastWeekEnd >= lastWeekStart) {
    const lwDays = getDaysInRange(lastWeekStart, lastWeekEnd);
    for (const day of lwDays) {
      const dateKey = formatDateKey(day);
      for (const h of activeHabits) {
        if (parseDateKey(h.createdAt) <= day) {
          if (isRest(restDays, h.id, dateKey)) continue;
          lwTotal++;
          if (isCompleted(completions, h.id, dateKey)) lwCount++;
        }
      }
    }
  }
  const lastWeekRate = lwTotal > 0 ? (lwCount / lwTotal) * 100 : 0;
  const rawDelta = weekRate - lastWeekRate;
  const trendScore = Math.max(0, Math.min(100, 50 + rawDelta));

  const consistencyScore = Math.round(
    0.40 * avg30Rate +
    0.25 * avg7Rate +
    0.20 * streakHealth +
    0.15 * trendScore
  );

  return {
    todayRate,
    todayCompleted,
    todayTotal,
    weekRate,
    monthRate,
    bestCurrentStreak: bestCurrent,
    bestAllTimeStreak: bestAllTime,
    consistencyScore: Math.min(consistencyScore, 100),
  };
}

export function computeHeatmapData(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {},
  startDate?: Date,
  endDate?: Date,
): HeatmapCell[] {
  const today = new Date();
  const end = endDate || today;
  const start = startDate || subWeeks(startOfISOWeek(today), 51);
  const activeHabits = habits.filter(h => !h.archivedAt);
  const days = getDaysInRange(start, end > today ? today : end);

  return days.map(day => {
    const dateKey = formatDateKey(day);
    let count = 0;
    let total = 0;
    for (const h of activeHabits) {
      if (h.createdAt <= dateKey) {
        if (isRest(restDays, h.id, dateKey)) continue;
        total++;
        if (isCompleted(completions, h.id, dateKey)) count++;
      }
    }
    return { date: dateKey, count, total };
  });
}

export function computeWeeklyTrend(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {},
  numWeeks: number = 8
): TrendPoint[] {
  const today = new Date();
  const activeHabits = habits.filter(h => !h.archivedAt);
  const result: TrendPoint[] = [];

  for (let i = numWeeks - 1; i >= 0; i--) {
    const weekDate = subWeeks(today, i);
    const ws = startOfISOWeek(weekDate);
    const we = endOfISOWeek(weekDate);
    const rangeEnd = we > today ? today : we;
    const days = getDaysInRange(ws, rangeEnd);

    let count = 0;
    let total = 0;
    for (const day of days) {
      const dateKey = formatDateKey(day);
      for (const h of activeHabits) {
        if (parseDateKey(h.createdAt) <= day) {
          if (isRest(restDays, h.id, dateKey)) continue;
          total++;
          if (isCompleted(completions, h.id, dateKey)) count++;
        }
      }
    }

    result.push({
      label: format(ws, 'MMM d'),
      rate: total > 0 ? Math.round((count / total) * 100) : 0,
      count,
      total,
    });
  }

  return result;
}

export function computeMonthlyTrend(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {},
  numMonths: number = 6
): TrendPoint[] {
  const today = new Date();
  const activeHabits = habits.filter(h => !h.archivedAt);
  const result: TrendPoint[] = [];

  for (let i = numMonths - 1; i >= 0; i--) {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const ms = startOfMonth(monthDate);
    const me = endOfMonth(monthDate);
    const rangeEnd = me > today ? today : me;
    const days = getDaysInRange(ms, rangeEnd);

    let count = 0;
    let total = 0;
    for (const day of days) {
      const dateKey = formatDateKey(day);
      for (const h of activeHabits) {
        if (parseDateKey(h.createdAt) <= day) {
          if (isRest(restDays, h.id, dateKey)) continue;
          total++;
          if (isCompleted(completions, h.id, dateKey)) count++;
        }
      }
    }

    result.push({
      label: format(ms, 'MMM'),
      rate: total > 0 ? Math.round((count / total) * 100) : 0,
      count,
      total,
    });
  }

  return result;
}

export function computeGlobalDayOfWeekRates(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {}
): { day: string; rate: number; count: number; total: number }[] {
  const today = new Date();
  const activeHabits = habits.filter(h => !h.archivedAt);
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  const totals = [0, 0, 0, 0, 0, 0, 0];

  for (const h of activeHabits) {
    const created = parseDateKey(h.createdAt);
    const days = getDaysInRange(created, today);
    for (const day of days) {
      const dateKey = formatDateKey(day);
      if (isRest(restDays, h.id, dateKey)) continue;
      const dow = getDayOfWeekISO(day);
      totals[dow]++;
      if (isCompleted(completions, h.id, dateKey)) {
        counts[dow]++;
      }
    }
  }

  return dayNames.map((name, i) => ({
    day: name,
    rate: totals[i] > 0 ? Math.round((counts[i] / totals[i]) * 100) : 0,
    count: counts[i],
    total: totals[i],
  }));
}

export function computeHabitBreakdown(
  habits: Habit[],
  completions: Record<string, boolean>,
  restDays: Record<string, boolean> = {}
): HabitBreakdownRow[] {
  return habits
    .filter(h => !h.archivedAt)
    .map(h => ({
      id: h.id,
      name: h.name,
      color: h.color,
      currentStreak: computeCurrentStreak(completions, h.id, h.createdAt, restDays),
      bestStreak: computeBestStreak(completions, h.id, h.createdAt, restDays),
      last7DayRate: Math.round(computeCompletionRate(completions, h.id, h.createdAt, restDays, 7)),
      last30DayRate: Math.round(computeCompletionRate(completions, h.id, h.createdAt, restDays, 30)),
      allTimeRate: Math.round(computeCompletionRate(completions, h.id, h.createdAt, restDays)),
    }))
    .sort((a, b) => b.currentStreak - a.currentStreak);
}
