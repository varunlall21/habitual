import { useState } from 'react';
import AnimatedNumber from '../ui/AnimatedNumber';

interface StreakCardProps {
  currentStreak: { habitName: string; length: number };
  bestStreak: { habitName: string; length: number };
}

export default function StreakCard({ currentStreak, bestStreak }: StreakCardProps) {
  const [hovered, setHovered] = useState<'current' | 'best' | null>(null);

  // Milestone system
  const milestones = [3, 7, 14, 21, 30, 60, 90, 180, 365];
  const nextMilestone = milestones.find(m => m > currentStreak.length) || currentStreak.length + 30;
  const milestoneProgress = Math.min((currentStreak.length / nextMilestone) * 100, 100);

  const getMilestoneLabel = (m: number) => {
    if (m <= 7) return `${m} days`;
    if (m <= 30) return `${m / 7} weeks`;
    if (m <= 90) return `${m} days`;
    return `${Math.round(m / 30)} months`;
  };

  return (
    <div className="card p-5">
      <p className="card-label">Streaks</p>
      <div className="space-y-4">
        {/* Current streak */}
        <div
          className={`flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl transition-all duration-200 ${
            hovered === 'current' ? 'bg-amber-50/60 dark:bg-amber-500/10' : ''
          }`}
          onMouseEnter={() => setHovered('current')}
          onMouseLeave={() => setHovered(null)}
        >
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center shrink-0 transition-transform duration-200 ${
            hovered === 'current' ? 'scale-110' : ''
          }`}>
            <span className="text-lg leading-none">&#128293;</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber value={currentStreak.length} className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none" />
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">days</span>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate">
              Current best{currentStreak.habitName ? ` — ${currentStreak.habitName}` : ''}
            </p>

            {/* Milestone progress */}
            {currentStreak.length > 0 && (
              <div className="mt-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium">
                    Next: {getMilestoneLabel(nextMilestone)}
                  </span>
                  <span className="text-[9px] text-amber-600 font-bold tabular-nums">
                    {Math.round(milestoneProgress)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-700 ease-out"
                    style={{ width: `${milestoneProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Best streak */}
        <div
          className={`border-t border-gray-100 dark:border-[#141414] pt-4 flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl transition-all duration-200 ${
            hovered === 'best' ? 'bg-violet-50/60 dark:bg-violet-500/10' : ''
          }`}
          onMouseEnter={() => setHovered('best')}
          onMouseLeave={() => setHovered(null)}
        >
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center shrink-0 transition-transform duration-200 ${
            hovered === 'best' ? 'scale-110' : ''
          }`}>
            <span className="text-lg leading-none">&#11088;</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber value={bestStreak.length} className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums leading-none" />
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">days</span>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate">
              All-time best{bestStreak.habitName ? ` — ${bestStreak.habitName}` : ''}
            </p>
            {/* Visual bar comparison */}
            {bestStreak.length > 0 && (
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-400 to-purple-400 transition-all duration-700 ease-out"
                    style={{
                      width: `${currentStreak.length > 0 ? Math.min((currentStreak.length / bestStreak.length) * 100, 100) : 0}%`,
                    }}
                  />
                </div>
                <span className="text-[9px] text-gray-400 font-medium tabular-nums whitespace-nowrap">
                  {currentStreak.length > 0
                    ? currentStreak.length >= bestStreak.length
                      ? 'at best'
                      : `${bestStreak.length - currentStreak.length}d to best`
                    : ''
                  }
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
