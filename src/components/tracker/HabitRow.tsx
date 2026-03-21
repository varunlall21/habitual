import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Habit } from '../../types';
import { formatDateKey, isToday, isFutureDate, parseDateKey, format } from '../../lib/dates';
import DayCell from './DayCell';

interface HabitRowProps {
  habit: Habit;
  days: Date[];
  isCompleted: (habitId: string, date: string) => boolean;
  toggleCompletion: (habitId: string, date: string) => void;
  isRestDay: (habitId: string, date: string) => boolean;
  toggleRestDay: (habitId: string, date: string) => void;
  onEdit: (habit: Habit) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function HabitRow({ habit, days, isCompleted, toggleCompletion, isRestDay, toggleRestDay, onEdit, onArchive, onDelete }: HabitRowProps) {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  const { completedCount, trackableDays } = useMemo(() => {
    let completed = 0;
    let trackable = 0;
    for (const day of days) {
      const dateKey = formatDateKey(day);
      if (dateKey < habit.createdAt) continue;
      if (isRestDay(habit.id, dateKey)) continue;
      trackable++;
      if (isCompleted(habit.id, dateKey)) completed++;
    }
    return { completedCount: completed, trackableDays: trackable };
  }, [days, habit.id, habit.createdAt, isCompleted, isRestDay]);

  const rate = trackableDays > 0 ? Math.round((completedCount / trackableDays) * 100) : 0;

  return (
    <div
      className={`grid items-center gap-1.5 py-1.5 px-1 rounded-xl transition-all duration-150 ${
        hovered ? 'bg-gray-50/80 dark:bg-white/[0.03]' : ''
      }`}
      style={{ gridTemplateColumns: `minmax(120px, 180px) repeat(${days.length}, minmax(28px, 1fr)) 64px` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Habit name + actions */}
      <div className="flex items-center gap-2 pr-2 min-w-0">
        <div
          className="w-2.5 h-2.5 rounded-md shrink-0"
          style={{ backgroundColor: habit.color }}
        />
        <span
          className="text-[13px] font-medium text-gray-700 dark:text-gray-300 truncate cursor-pointer hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          onClick={() => navigate(`/habit/${habit.id}`)}
          title={habit.name}
        >
          {habit.name}
        </span>
        <div className={`flex items-center gap-0.5 ml-auto shrink-0 transition-opacity duration-100 ${
          hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          {/* Edit */}
          <div className="relative group/edit">
            <button
              onClick={() => onEdit(habit)}
              className="p-1 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:shadow-sm dark:hover:shadow-none text-gray-400 dark:text-gray-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-all"
              aria-label={`Edit ${habit.name}`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-semibold bg-gray-800 dark:bg-gray-700 text-white px-1.5 py-0.5 rounded opacity-0 group-hover/edit:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity duration-200 delay-0 group-hover/edit:delay-[1000ms]">
              Edit
            </span>
          </div>
          {/* Archive */}
          <div className="relative group/archive">
            <button
              onClick={() => onArchive(habit.id)}
              className="p-1 rounded-md hover:bg-amber-50 dark:hover:bg-amber-500/10 hover:shadow-sm dark:hover:shadow-none text-gray-400 dark:text-gray-500 hover:text-amber-500 dark:hover:text-amber-400 transition-all"
              aria-label={`Archive ${habit.name}`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="5" rx="1" />
                <path d="M4 8v11a2 2 0 002 2h12a2 2 0 002-2V8" />
                <path d="M10 12h4" />
              </svg>
            </button>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-semibold bg-gray-800 dark:bg-gray-700 text-white px-1.5 py-0.5 rounded opacity-0 group-hover/archive:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity duration-200 delay-0 group-hover/archive:delay-[1000ms]">
              Archive
            </span>
          </div>
          {/* Delete */}
          <div className="relative group/delete">
            <button
              onClick={() => onDelete(habit.id)}
              className="p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 dark:text-gray-500 hover:text-red-500 transition-all"
              aria-label={`Delete ${habit.name}`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              </svg>
            </button>
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-semibold bg-gray-800 dark:bg-gray-700 text-white px-1.5 py-0.5 rounded opacity-0 group-hover/delete:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity duration-200 delay-0 group-hover/delete:delay-[1000ms]">
              Delete
            </span>
          </div>
        </div>
      </div>

      {/* Day cells */}
      {days.map((day, i) => {
        const dateKey = formatDateKey(day);
        const disabled = formatDateKey(day) < habit.createdAt;
        const future = isFutureDate(day);

        return (
          <DayCell
            key={i}
            completed={isCompleted(habit.id, dateKey)}
            color={habit.color}
            disabled={disabled}
            future={future}
            isToday={isToday(day)}
            isRestDay={isRestDay(habit.id, dateKey)}
            dateLabel={format(day, 'EEE, MMM d')}
            onClick={() => toggleCompletion(habit.id, dateKey)}
            onToggleRestDay={() => toggleRestDay(habit.id, dateKey)}
          />
        );
      })}

      {/* Rate column */}
      <div className="flex items-center justify-center gap-1.5">
        <div className="w-7 h-1.5 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${rate}%`,
              backgroundColor: habit.color,
              opacity: rate > 0 ? 1 : 0,
            }}
          />
        </div>
        <span className={`text-[11px] tabular-nums font-semibold min-w-[26px] text-right ${
          rate >= 80 ? 'text-emerald-600' : rate >= 50 ? 'text-amber-600' : 'text-gray-400 dark:text-gray-500'
        }`}>
          {rate}%
        </span>
      </div>
    </div>
  );
}
