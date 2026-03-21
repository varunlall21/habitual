import { createContext, useContext, ReactNode } from 'react';
import { useHabits } from '../hooks/useHabits';
import { useAnalytics } from '../hooks/useAnalytics';

type HabitContextType = ReturnType<typeof useHabits> & ReturnType<typeof useAnalytics>;

const HabitContext = createContext<HabitContextType | null>(null);

export function HabitProvider({ children }: { children: ReactNode }) {
  const habitsData = useHabits();
  const analyticsData = useAnalytics(habitsData.habits, habitsData.completions, habitsData.restDays);

  return (
    <HabitContext.Provider value={{ ...habitsData, ...analyticsData }}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabitContext() {
  const context = useContext(HabitContext);
  if (!context) throw new Error('useHabitContext must be used within HabitProvider');
  return context;
}
