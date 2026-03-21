import { useMemo, useState, useEffect } from 'react';
import { Habit } from '../../types';
import { formatDateKey, isToday, isFutureDate, parseDateKey, format } from '../../lib/dates';
import { startOfMonth, endOfMonth, getDay, addDays, eachDayOfInterval } from 'date-fns';

interface MonthCalendarViewProps {
  habits: Habit[];
  viewDate: Date;
  isCompleted: (habitId: string, date: string) => boolean;
  toggleCompletion: (habitId: string, date: string) => void;
  isRestDay: (habitId: string, date: string) => boolean;
  toggleRestDay: (habitId: string, date: string) => void;
}

export default function MonthCalendarView({ habits, viewDate, isCompleted, toggleCompletion, isRestDay, toggleRestDay }: MonthCalendarViewProps) {
  const todayStr = formatDateKey(new Date());
  const todayInThisMonth = new Date().getMonth() === viewDate.getMonth() && new Date().getFullYear() === viewDate.getFullYear();
  const [expandedDay, setExpandedDay] = useState<string | null>(todayInThisMonth ? todayStr : null);

  // Reset expanded day when navigating months; auto-expand today if viewing current month
  useEffect(() => {
    const isCurrentMonth = new Date().getMonth() === viewDate.getMonth() && new Date().getFullYear() === viewDate.getFullYear();
    setExpandedDay(isCurrentMonth ? formatDateKey(new Date()) : null);
  }, [viewDate]);

  const activeHabits = habits.filter(h => !h.archivedAt);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(viewDate);
    const startDow = getDay(monthStart); // 0=Sun

    // Pad start to align to Sunday
    const gridStart = addDays(monthStart, -startDow);

    // Build 6 weeks (42 days) to always fill the grid
    const days: Date[] = [];
    let d = gridStart;
    while (days.length < 42) {
      days.push(d);
      d = addDays(d, 1);
    }

    // Trim trailing week if entirely outside the month
    const lastWeekStart = days[35];
    if (lastWeekStart.getMonth() !== viewDate.getMonth()) {
      return days.slice(0, 35);
    }

    return days;
  }, [viewDate]);

  const handleDayClick = (dateKey: string) => {
    setExpandedDay(expandedDay === dateKey ? null : dateKey);
  };

  const handleHabitToggle = (habitId: string, dateKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleCompletion(habitId, dateKey);
  };

  const handleHabitRestDay = (habitId: string, dateKey: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleRestDay(habitId, dateKey);
  };

  return (
    <div className="px-4 pt-3 pb-2">
      {/* Day of week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider py-1.5">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, i) => {
          const dateKey = formatDateKey(day);
          const isCurrentMonth = day.getMonth() === viewDate.getMonth();
          const today = dateKey === todayStr;
          const future = isFutureDate(day);
          const isExpanded = expandedDay === dateKey;

          // Habit completions for this day
          const habitsForDay = activeHabits.filter(h => dateKey >= h.createdAt);
          const trackableHabits = habitsForDay.filter(h => !isRestDay(h.id, dateKey));
          const completedCount = trackableHabits.filter(h => isCompleted(h.id, dateKey)).length;
          const totalCount = trackableHabits.length;

          return (
            <div
              key={i}
              onClick={() => isCurrentMonth && handleDayClick(dateKey)}
              className={`
                relative min-h-[60px] rounded-xl p-1.5 transition-all duration-150 cursor-pointer select-none
                ${isCurrentMonth
                  ? today
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 ring-2 ring-indigo-500 ring-offset-1'
                    : isExpanded
                      ? 'bg-gray-50 dark:bg-[#050505] ring-2 ring-indigo-300 ring-offset-1'
                      : 'bg-white dark:bg-[#0a0a0a] hover:bg-gray-50 dark:hover:bg-white/5 border border-gray-100 dark:border-[#141414] hover:border-gray-200 dark:hover:border-[#1c1c1c]'
                  : 'bg-gray-50/40 dark:bg-white/[0.02] opacity-40 cursor-default'
                }
                ${future && isCurrentMonth ? 'border-dashed' : ''}
              `}
            >
              {/* Date number */}
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[12px] font-semibold leading-none ${
                  today
                    ? 'bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]'
                    : isCurrentMonth
                      ? 'text-gray-700 dark:text-gray-300'
                      : 'text-gray-300 dark:text-gray-600'
                }`}>
                  {day.getDate()}
                </span>
                {isCurrentMonth && totalCount > 0 && (
                  <span className={`text-[9px] font-bold tabular-nums ${
                    completedCount === totalCount
                      ? 'text-emerald-500'
                      : completedCount > 0
                        ? 'text-amber-500'
                        : 'text-gray-300 dark:text-gray-600'
                  }`}>
                    {completedCount}/{totalCount}
                  </span>
                )}
              </div>

              {/* Habit dots */}
              {isCurrentMonth && !isExpanded && (
                <div className="flex flex-wrap gap-[3px]">
                  {habitsForDay.map(h => {
                    const rest = isRestDay(h.id, dateKey);
                    const done = isCompleted(h.id, dateKey);
                    return (
                      <button
                        key={h.id}
                        onClick={(e) => handleHabitToggle(h.id, dateKey, e)}
                        onContextMenu={(e) => handleHabitRestDay(h.id, dateKey, e)}
                        className={`w-[10px] h-[10px] rounded-sm transition-all duration-150 hover:scale-125 active:scale-90 ${
                          rest
                            ? 'opacity-40 ring-1 ring-amber-400'
                            : done
                              ? 'shadow-sm'
                              : 'opacity-25'
                        }`}
                        style={{ backgroundColor: rest ? 'transparent' : h.color }}
                        title={`${h.name} — ${rest ? 'Rest day' : done ? 'Done' : 'Not done'} (right-click for rest day)`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Expanded view — full habit list */}
              {isCurrentMonth && isExpanded && (
                <div className="space-y-[3px]">
                  {habitsForDay.map(h => {
                    const done = isCompleted(h.id, dateKey);
                    const rest = isRestDay(h.id, dateKey);
                    return (
                      <button
                        key={h.id}
                        onClick={(e) => handleHabitToggle(h.id, dateKey, e)}
                        onContextMenu={(e) => handleHabitRestDay(h.id, dateKey, e)}
                        className={`w-full flex items-center gap-1.5 px-1.5 py-[3px] rounded-md transition-all text-left hover:bg-white/80 dark:hover:bg-white/5 active:scale-[0.97] ${
                          rest
                            ? 'bg-amber-50/40 dark:bg-amber-500/5'
                            : done
                              ? 'bg-white/60 dark:bg-white/5 shadow-sm'
                              : ''
                        }`}
                      >
                        <div
                          className={`w-3 h-3 rounded-[3px] shrink-0 flex items-center justify-center transition-all ${
                            rest
                              ? 'ring-1 ring-amber-400 opacity-50'
                              : done
                                ? 'shadow-sm'
                                : 'opacity-30'
                          }`}
                          style={{ backgroundColor: rest ? 'transparent' : h.color }}
                        >
                          {done && !rest && (
                            <svg width="8" height="8" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                              <path d="M3 6L5 8L9 4" />
                            </svg>
                          )}
                          {rest && (
                            <svg width="7" height="7" viewBox="0 0 16 16" fill="none" className="text-amber-400">
                              <rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor" />
                              <rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-[10px] font-medium truncate ${
                          rest
                            ? 'text-amber-500 dark:text-amber-400'
                            : done
                              ? 'text-gray-700 dark:text-gray-300'
                              : 'text-gray-400 dark:text-gray-500'
                        }`}>
                          {h.name}
                          {rest && <span className="ml-1 text-[8px] opacity-70">rest</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      {activeHabits.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-2.5 border-t border-gray-100 dark:border-[#141414]">
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Habits:</span>
          {activeHabits.map(h => (
            <div key={h.id} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: h.color }} />
              <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">{h.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
