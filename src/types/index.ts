export interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: string; // YYYY-MM-DD
  archivedAt: string | null;
}

export interface AppState {
  habits: Habit[];
  completions: Record<string, boolean>; // "habitId:YYYY-MM-DD" → true
  restDays: Record<string, boolean>; // "habitId:YYYY-MM-DD" → true
}

export interface HabitStats {
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  totalDaysTracked: number;
  allTimeRate: number;
  last7DayRate: number;
  last30DayRate: number;
  dayOfWeekRates: number[]; // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  weeklyCompletions: { week: string; count: number; total: number; rate: number }[];
  monthlyCompletions: { month: string; count: number; total: number; rate: number }[];
  streakHistory: { start: string; end: string; length: number }[];
}

export interface GlobalStats {
  todayRate: number;
  todayCompleted: number;
  todayTotal: number;
  weekRate: number;
  monthRate: number;
  bestCurrentStreak: { habitName: string; length: number };
  bestAllTimeStreak: { habitName: string; length: number };
  consistencyScore: number;
}

export interface HeatmapCell {
  date: string;
  count: number;
  total: number;
}

export interface TrendPoint {
  label: string;
  rate: number;
  count: number;
  total: number;
}

export interface HabitBreakdownRow {
  id: string;
  name: string;
  color: string;
  currentStreak: number;
  bestStreak: number;
  last7DayRate: number;
  last30DayRate: number;
  allTimeRate: number;
}

export const HABIT_COLORS = [
  '#6366f1', // indigo
  '#22c55e', // green
  '#f43f5e', // rose
  '#f97316', // orange
  '#06b6d4', // cyan
  '#8b5cf6', // violet
  '#eab308', // yellow
  '#ec4899', // pink
];
