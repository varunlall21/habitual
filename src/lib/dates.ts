import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isToday as isTodayFns,
  isFuture as isFutureFns,
  isBefore,
  parseISO,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  differenceInDays,
  getDay,
  startOfISOWeek,
  endOfISOWeek,
} from 'date-fns';

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseDateKey(key: string): Date {
  return parseISO(key);
}

export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfISOWeek(date),
    end: endOfISOWeek(date),
  };
}

export function getMonthRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
}

export function getDaysInRange(start: Date, end: Date): Date[] {
  return eachDayOfInterval({ start, end });
}

export function isToday(date: Date): boolean {
  return isTodayFns(date);
}

export function isFutureDate(date: Date): boolean {
  return isFutureFns(date);
}

export function isBeforeDate(date: Date, compare: Date): boolean {
  return isBefore(date, compare);
}

export function formatDayLabel(date: Date): string {
  return format(date, 'EEE');
}

export function formatDayNumber(date: Date): string {
  return format(date, 'd');
}

export function formatMonthYear(date: Date): string {
  return format(date, 'MMM yyyy');
}

export function formatDateRange(start: Date, end: Date): string {
  if (format(start, 'MMM yyyy') === format(end, 'MMM yyyy')) {
    return `${format(start, 'MMM d')} – ${format(end, 'd, yyyy')}`;
  }
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
}

export function formatWeekLabel(date: Date): string {
  return format(date, 'MMM d');
}

export function formatMonthLabel(date: Date): string {
  return format(date, 'MMM');
}

export function navigateWeek(date: Date, direction: 'prev' | 'next'): Date {
  return direction === 'next' ? addWeeks(date, 1) : subWeeks(date, 1);
}

export function navigateMonth(date: Date, direction: 'prev' | 'next'): Date {
  return direction === 'next' ? addMonths(date, 1) : subMonths(date, 1);
}

export function daysBetween(start: Date, end: Date): number {
  return differenceInDays(end, start);
}

// Returns 0=Mon, 1=Tue, ..., 6=Sun (ISO standard)
export function getDayOfWeekISO(date: Date): number {
  const d = getDay(date); // 0=Sun, 1=Mon, ...
  return d === 0 ? 6 : d - 1;
}

export { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfISOWeek, endOfISOWeek, addWeeks, subWeeks, addMonths, subMonths, parseISO, format, eachDayOfInterval };
