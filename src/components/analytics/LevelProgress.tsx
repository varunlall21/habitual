import { useMemo } from 'react';
import { HabitBreakdownRow } from '../../types';
import AnimatedNumber from '../ui/AnimatedNumber';

interface LevelProgressProps {
  totalCompletions: number;
  consistencyScore: number;
  habitBreakdown: HabitBreakdownRow[];
}

const LEVELS = [
  { name: 'Beginner', threshold: 0, color: '#9ca3af' },
  { name: 'Starter', threshold: 10, color: '#22c55e' },
  { name: 'Committed', threshold: 30, color: '#16a34a' },
  { name: 'Dedicated', threshold: 75, color: '#eab308' },
  { name: 'Warrior', threshold: 150, color: '#f97316' },
  { name: 'Champion', threshold: 300, color: '#f59e0b' },
  { name: 'Legend', threshold: 500, color: '#8b5cf6' },
  { name: 'Master', threshold: 1000, color: '#6366f1' },
  { name: 'Transcendent', threshold: 2000, color: '#4f46e5' },
];

export default function LevelProgress({ totalCompletions, consistencyScore, habitBreakdown }: LevelProgressProps) {
  const { level, levelIndex, nextLevel, xp, progress } = useMemo(() => {
    const xp = totalCompletions;
    let currentLevel = LEVELS[0];
    let idx = 0;
    let next: typeof LEVELS[0] | null = LEVELS[1];

    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].threshold) {
        currentLevel = LEVELS[i];
        idx = i;
        next = LEVELS[i + 1] || null;
        break;
      }
    }

    const xpInLevel = xp - currentLevel.threshold;
    const xpForNext = next ? next.threshold - currentLevel.threshold : 1;
    const progress = next ? Math.min((xpInLevel / xpForNext) * 100, 100) : 100;

    return { level: currentLevel, levelIndex: idx, nextLevel: next, xp, progress };
  }, [totalCompletions]);

  const activeStreaks = habitBreakdown.filter(h => h.currentStreak > 0).length;

  return (
    <div className="card px-5 py-4">
      <div className="flex items-center gap-4">
        {/* Level number */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${level.color}12`, border: `1.5px solid ${level.color}25` }}
        >
          <span className="text-base font-extrabold" style={{ color: level.color }}>
            L{levelIndex + 1}
          </span>
        </div>

        {/* Info + bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{level.name}</span>
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium tabular-nums">
              {xp} completions
            </span>
            {activeStreaks > 0 && (
              <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded-md ml-auto">
                {activeStreaks} active streak{activeStreaks !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${Math.max(progress, 2)}%`,
                backgroundColor: level.color,
              }}
            />
          </div>
          {nextLevel && (
            <div className="flex items-center justify-between mt-1">
              <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium tabular-nums">{Math.round(progress)}%</span>
              <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium">
                {nextLevel.threshold - xp} to {nextLevel.name}
              </span>
            </div>
          )}
        </div>

        {/* Score */}
        <div className="hidden sm:flex flex-col items-center gap-0.5 pl-4 border-l border-gray-100 dark:border-[#141414] shrink-0">
          <AnimatedNumber value={consistencyScore} className="text-xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none" />
          <span className="text-[9px] text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider">Score</span>
        </div>
      </div>
    </div>
  );
}
