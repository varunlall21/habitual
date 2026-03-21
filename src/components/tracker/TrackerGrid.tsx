import { useState, useMemo } from 'react';
import { Habit } from '../../types';
import { useHabitContext } from '../../context/HabitContext';
import {
  getWeekRange,
  getMonthRange,
  getDaysInRange,
  navigateWeek,
  navigateMonth,
  formatDateRange,
  formatDateKey,
  isFutureDate,
  parseDateKey,
  format,
} from '../../lib/dates';
import { startOfMonth, endOfMonth } from 'date-fns';
import DateHeader from './DateHeader';
import HabitRow from './HabitRow';
import HabitForm from './HabitForm';
import MonthCalendarView from './MonthCalendarView';

type ViewMode = 'week' | '2week' | 'month';

export default function TrackerGrid() {
  const { habits, isCompleted, toggleCompletion, isRestDay, toggleRestDay, addHabit, editHabit, deleteHabit, archiveHabit, unarchiveHabit } = useHabitContext();
  const [viewDate, setViewDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('2week');
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const range = useMemo(() => {
    if (viewMode === 'week') return getWeekRange(viewDate);
    if (viewMode === 'month') return getMonthRange(viewDate);
    const weekRange = getWeekRange(viewDate);
    const twoWeekEnd = new Date(weekRange.end);
    twoWeekEnd.setDate(twoWeekEnd.getDate() + 7);
    return { start: weekRange.start, end: twoWeekEnd };
  }, [viewDate, viewMode]);

  const days = getDaysInRange(range.start, range.end);
  const activeHabits = habits.filter(h => !h.archivedAt);
  const archivedHabits = habits.filter(h => !!h.archivedAt);

  const handleNavigate = (direction: 'prev' | 'next') => {
    if (viewMode === '2week') {
      setViewDate(
        direction === 'next'
          ? new Date(viewDate.getTime() + 14 * 86400000)
          : new Date(viewDate.getTime() - 14 * 86400000)
      );
    } else {
      setViewDate(
        viewMode === 'week'
          ? navigateWeek(viewDate, direction)
          : navigateMonth(viewDate, direction)
      );
    }
  };

  const handleToday = () => setViewDate(new Date());

  const handleFormSubmit = (name: string, color: string) => {
    if (editingHabit) {
      editHabit(editingHabit.id, name, color);
    } else {
      addHabit(name, color);
    }
    setShowForm(false);
    setEditingHabit(null);
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      deleteHabit(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  // Summary row for grid views
  const daySummary = useMemo(() => {
    return days.map(day => {
      const dateKey = formatDateKey(day);
      let completed = 0;
      let total = 0;
      for (const h of activeHabits) {
        if (dateKey >= h.createdAt) {
          if (isRestDay(h.id, dateKey)) continue;
          total++;
          if (isCompleted(h.id, dateKey)) completed++;
        }
      }
      return { completed, total };
    });
  }, [days, activeHabits, isCompleted, isRestDay]);

  // Month label for month view header
  const monthLabel = useMemo(() => {
    if (viewMode === 'month') {
      return format(viewDate, 'MMMM yyyy');
    }
    return formatDateRange(range.start, range.end);
  }, [viewMode, viewDate, range]);

  return (
    <div className="card overflow-hidden animate-scaleIn">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-[#141414] bg-gradient-to-r from-gray-50/80 to-gray-50/40 dark:from-[#050505]/80 dark:to-[#050505]/40">
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleNavigate('prev')}
            className="p-2 rounded-lg hover:bg-white dark:hover:bg-white/5 hover:shadow-sm dark:hover:shadow-none text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95"
            aria-label="Previous"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M10 4L6 8L10 12" />
            </svg>
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors active:scale-95 uppercase tracking-wide"
          >
            Today
          </button>
          <button
            onClick={() => handleNavigate('next')}
            className="p-2 rounded-lg hover:bg-white dark:hover:bg-white/5 hover:shadow-sm dark:hover:shadow-none text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95"
            aria-label="Next"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 4L10 8L6 12" />
            </svg>
          </button>
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 ml-2 hidden sm:inline">
            {monthLabel}
          </span>
        </div>

        <div className="flex items-center gap-0.5 bg-gray-100/80 dark:bg-[#111111]/80 rounded-lg p-0.5">
          {(['week', '2week', 'month'] as ViewMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                viewMode === mode
                  ? 'bg-white dark:bg-[#111111] text-gray-900 dark:text-gray-100 shadow-sm dark:shadow-none'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {mode === '2week' ? '2W' : mode === 'week' ? '1W' : 'Mo'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid view (week / 2-week) */}
      {viewMode !== 'month' && (
        <div className="px-4 pt-3 pb-2">
          <div className="min-w-fit">
            <DateHeader days={days} />

            <div className="space-y-0.5">
              {activeHabits.map(habit => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  days={days}
                  isCompleted={isCompleted}
                  toggleCompletion={toggleCompletion}
                  isRestDay={isRestDay}
                  toggleRestDay={toggleRestDay}
                  onEdit={handleEdit}
                  onArchive={archiveHabit}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Summary row */}
            {activeHabits.length > 1 && (
              <div
                className="grid items-center gap-1.5 pt-2.5 mt-2 border-t border-gray-100 dark:border-[#141414]"
                style={{ gridTemplateColumns: `minmax(120px, 180px) repeat(${days.length}, minmax(28px, 1fr)) 64px` }}
              >
                <div className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider pl-1">
                  Daily total
                </div>
                {daySummary.map((s, i) => (
                  <div key={i} className="flex items-center justify-center">
                    {s.total > 0 ? (
                      <span className={`text-[10px] font-bold tabular-nums ${
                        s.completed === s.total
                          ? 'text-emerald-500'
                          : s.completed > 0
                          ? 'text-amber-500'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}>
                        {s.completed}/{s.total}
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-200 dark:text-gray-700">-</span>
                    )}
                  </div>
                ))}
                <div />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Month calendar view */}
      {viewMode === 'month' && (
        <MonthCalendarView
          habits={habits}
          viewDate={viewDate}
          isCompleted={isCompleted}
          toggleCompletion={toggleCompletion}
          isRestDay={isRestDay}
          toggleRestDay={toggleRestDay}
        />
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="px-5 py-2 bg-red-50 dark:bg-red-500/10 border-t border-red-100 dark:border-red-500/20 animate-fadeIn">
          <p className="text-[11px] text-red-600 text-center font-semibold">
            Click delete again to confirm removal
          </p>
        </div>
      )}

      {/* Archived habits section */}
      {archivedHabits.length > 0 && (
        <div className="border-t border-gray-100 dark:border-[#141414]">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="w-full px-5 py-2.5 flex items-center gap-2 text-[11px] font-semibold text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors uppercase tracking-wider"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={`transition-transform duration-200 ${showArchived ? 'rotate-90' : ''}`}
            >
              <path d="M6 4L10 8L6 12" />
            </svg>
            Archived ({archivedHabits.length})
          </button>
          {showArchived && (
            <div className="px-5 pb-3 space-y-1.5 animate-fadeIn">
              {archivedHabits.map(habit => (
                <div
                  key={habit.id}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50/80 dark:bg-white/[0.02] group"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-md shrink-0 opacity-50"
                    style={{ backgroundColor: habit.color }}
                  />
                  <span className="text-[13px] font-medium text-gray-500 dark:text-gray-400 truncate flex-1">
                    {habit.name}
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">
                    Archived {habit.archivedAt}
                  </span>
                  <button
                    onClick={() => unarchiveHabit(habit.id)}
                    className="text-[10px] font-semibold text-indigo-500 hover:text-indigo-600 transition-colors px-2 py-1 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
                  >
                    Unarchive
                  </button>
                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="text-[10px] font-semibold text-red-400 hover:text-red-500 transition-colors px-2 py-1 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-100 dark:border-[#141414] flex items-center justify-between">
        <button
          onClick={() => { setEditingHabit(null); setShowForm(true); }}
          className="flex items-center gap-2 text-[13px] text-gray-400 dark:text-gray-500 hover:text-indigo-600 transition-all group active:scale-[0.98]"
        >
          <div className="w-6 h-6 rounded-lg border-2 border-dashed border-gray-200 dark:border-[#1c1c1c] group-hover:border-indigo-400 dark:group-hover:border-indigo-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 flex items-center justify-center transition-all">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 1V11M1 6H11" />
            </svg>
          </div>
          <span className="font-medium">Add habit</span>
        </button>
        {activeHabits.length > 0 && (
          <span className="text-[11px] text-gray-400 dark:text-gray-500 tabular-nums">
            {activeHabits.length} habit{activeHabits.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Rest day tip */}
      {activeHabits.length > 0 && (
        <div className="px-5 pb-3 -mt-1 flex items-center gap-1.5">
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" className="text-gray-300 dark:text-gray-600 shrink-0">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] text-gray-300 dark:text-gray-600 font-medium">
            Right-click a day to mark it as a rest day — streaks won't break
          </span>
        </div>
      )}

      {/* Empty state */}
      {activeHabits.length === 0 && (
        <div className="px-5 pb-10 pt-6 text-center animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-50 dark:from-indigo-500/10 to-violet-50 dark:to-violet-500/10 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
            </svg>
          </div>
          <p className="text-gray-800 dark:text-gray-200 text-sm font-semibold">Start tracking your habits</p>
          <p className="text-gray-400 dark:text-gray-500 text-xs mt-1 max-w-[240px] mx-auto leading-relaxed">
            Create your first habit and check it off each day to build consistency.
          </p>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <HabitForm
          editingHabit={editingHabit}
          onSubmit={handleFormSubmit}
          onCancel={() => { setShowForm(false); setEditingHabit(null); }}
        />
      )}
    </div>
  );
}
