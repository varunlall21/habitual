import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths } from 'date-fns';
import { formatDateKey, parseDateKey } from '../../lib/dates';
import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface HistoryCalendarProps {
  habitId: string;
  habitColor: string;
  createdAt: string;
  completions: Record<string, boolean>;
}

export default function HistoryCalendar({ habitId, habitColor, createdAt, completions }: HistoryCalendarProps) {
  const today = new Date();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [tooltip, setTooltip] = useState<{ date: Date; done: boolean; x: number; y: number } | null>(null);

  const months: Date[] = [];
  for (let i = 11; i >= 0; i--) {
    months.push(subMonths(today, i));
  }

  const isCompleted = (date: Date) => completions[`${habitId}:${formatDateKey(date)}`] === true;
  const created = parseDateKey(createdAt);

  const handleMouseEnter = (date: Date, done: boolean, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.closest('.card')?.getBoundingClientRect();
    if (!parentRect) return;
    setTooltip({
      date, done,
      x: rect.left - parentRect.left + rect.width / 2,
      y: rect.top - parentRect.top - 6,
    });
  };

  return (
    <div className="card p-5 relative">
      <p className="card-label">12-Month History</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {months.map(month => {
          const mStart = startOfMonth(month);
          const mEnd = endOfMonth(month);
          const days = eachDayOfInterval({ start: mStart, end: mEnd });
          const startPadding = (getDay(mStart) + 6) % 7;

          return (
            <div key={format(month, 'yyyy-MM')}>
              <p className="text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-2">{format(month, 'MMMM yyyy')}</p>
              <div className="grid grid-cols-7 gap-[3px]">
                {Array.from({ length: startPadding }, (_, i) => (
                  <div key={`pad-${i}`} className="w-4 h-4" />
                ))}
                {days.map(day => {
                  const before = day < created;
                  const future = day > today;
                  const done = !before && !future && isCompleted(day);
                  const trackable = !before && !future;

                  return (
                    <div
                      key={formatDateKey(day)}
                      className={`w-4 h-4 rounded-[3px] transition-all duration-100 ${
                        trackable ? 'cursor-default hover:ring-1 hover:ring-gray-300 dark:hover:ring-[#252525] hover:ring-offset-1' : ''
                      }`}
                      style={{
                        backgroundColor: before || future
                          ? 'transparent'
                          : done
                          ? habitColor
                          : isDark ? '#111111' : '#f1f2f4',
                      }}
                      onMouseEnter={trackable ? (e) => handleMouseEnter(day, done, e) : undefined}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="tooltip absolute -translate-x-1/2 -translate-y-full"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <span className="font-semibold">{format(tooltip.date, 'EEE, MMM d')}</span>
          <span className={`ml-1.5 ${tooltip.done ? 'text-emerald-400' : 'text-gray-400'}`}>
            {tooltip.done ? 'Done' : 'Missed'}
          </span>
        </div>
      )}
    </div>
  );
}
