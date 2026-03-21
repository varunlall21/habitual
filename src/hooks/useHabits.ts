import { useState, useCallback, useEffect } from 'react';
import { Habit, AppState, HABIT_COLORS } from '../types';
import { loadState, saveState } from '../lib/storage';
import { formatDateKey } from '../lib/dates';

export function useHabits() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const addHabit = useCallback((name: string, color?: string) => {
    setState(prev => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: crypto.randomUUID(),
          name,
          color: color || HABIT_COLORS[prev.habits.length % HABIT_COLORS.length],
          createdAt: formatDateKey(new Date()),
          archivedAt: null,
        },
      ],
    }));
  }, []);

  const editHabit = useCallback((id: string, name: string, color: string) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h => (h.id === id ? { ...h, name, color } : h)),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState(prev => {
      const newCompletions = { ...prev.completions };
      const newRestDays = { ...prev.restDays };
      Object.keys(newCompletions).forEach(key => {
        if (key.startsWith(id + ':')) delete newCompletions[key];
      });
      Object.keys(newRestDays).forEach(key => {
        if (key.startsWith(id + ':')) delete newRestDays[key];
      });
      return {
        habits: prev.habits.filter(h => h.id !== id),
        completions: newCompletions,
        restDays: newRestDays,
      };
    });
  }, []);

  const archiveHabit = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h =>
        h.id === id ? { ...h, archivedAt: formatDateKey(new Date()) } : h
      ),
    }));
  }, []);

  const unarchiveHabit = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h =>
        h.id === id ? { ...h, archivedAt: null } : h
      ),
    }));
  }, []);

  const toggleCompletion = useCallback((habitId: string, date: string) => {
    setState(prev => {
      const key = `${habitId}:${date}`;
      const newCompletions = { ...prev.completions };
      const newRestDays = { ...prev.restDays };
      if (newCompletions[key]) {
        delete newCompletions[key];
      } else {
        newCompletions[key] = true;
        // Mutual exclusion: clear rest day when completing
        delete newRestDays[key];
      }
      return { ...prev, completions: newCompletions, restDays: newRestDays };
    });
  }, []);

  const toggleRestDay = useCallback((habitId: string, date: string) => {
    setState(prev => {
      const key = `${habitId}:${date}`;
      const newRestDays = { ...prev.restDays };
      const newCompletions = { ...prev.completions };
      if (newRestDays[key]) {
        delete newRestDays[key];
      } else {
        newRestDays[key] = true;
        // Mutual exclusion: clear completion when marking rest day
        delete newCompletions[key];
      }
      return { ...prev, restDays: newRestDays, completions: newCompletions };
    });
  }, []);

  const isCompleted = useCallback(
    (habitId: string, date: string) => {
      return state.completions[`${habitId}:${date}`] === true;
    },
    [state.completions]
  );

  const isRestDay = useCallback(
    (habitId: string, date: string) => {
      return state.restDays[`${habitId}:${date}`] === true;
    },
    [state.restDays]
  );

  const getHabitById = useCallback(
    (id: string) => state.habits.find(h => h.id === id),
    [state.habits]
  );

  const loadDemoData = useCallback(() => {
    const demoHabits: Habit[] = [
      { id: 'demo-1', name: 'Reading', color: '#6366f1', createdAt: '2026-01-01', archivedAt: null },
      { id: 'demo-2', name: 'Exercise', color: '#22c55e', createdAt: '2026-01-01', archivedAt: null },
      { id: 'demo-3', name: 'Meditation', color: '#8b5cf6', createdAt: '2026-01-15', archivedAt: null },
      { id: 'demo-4', name: 'Journaling', color: '#f97316', createdAt: '2026-02-01', archivedAt: null },
      { id: 'demo-5', name: 'Hydration', color: '#06b6d4', createdAt: '2026-01-01', archivedAt: null },
    ];

    const completions: Record<string, boolean> = {};
    const today = new Date();

    for (const habit of demoHabits) {
      const created = new Date(habit.createdAt);
      const current = new Date(created);

      while (current <= today) {
        let probability = 0.7;
        if (habit.id === 'demo-1') probability = 0.85;
        if (habit.id === 'demo-2') probability = 0.6;
        if (habit.id === 'demo-3') probability = 0.75;
        if (habit.id === 'demo-4') probability = 0.5;
        if (habit.id === 'demo-5') probability = 0.9;

        const dayOfWeek = current.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) probability *= 0.8;

        const daysAgo = Math.floor((today.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
        if (daysAgo < 14) probability = Math.min(probability + 0.15, 0.95);

        if (Math.random() < probability) {
          const key = `${habit.id}:${formatDateKey(current)}`;
          completions[key] = true;
        }

        current.setDate(current.getDate() + 1);
      }
    }

    setState({ habits: demoHabits, completions, restDays: {} });
  }, []);

  return {
    habits: state.habits,
    completions: state.completions,
    restDays: state.restDays,
    addHabit,
    editHabit,
    deleteHabit,
    archiveHabit,
    unarchiveHabit,
    toggleCompletion,
    toggleRestDay,
    isCompleted,
    isRestDay,
    getHabitById,
    loadDemoData,
  };
}
