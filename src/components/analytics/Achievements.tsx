import { useMemo, useState } from 'react';
import { GlobalStats, HabitBreakdownRow, TrendPoint } from '../../types';

interface AchievementsProps {
  globalStats: GlobalStats;
  habitBreakdown: HabitBreakdownRow[];
  weeklyTrend: TrendPoint[];
  totalCompletions: number;
  totalHabits: number;
}

interface Badge {
  id: string;
  emoji: string;
  name: string;
  description: string;
  unlocked: boolean;
  color: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export default function Achievements({ globalStats, habitBreakdown, weeklyTrend, totalCompletions, totalHabits }: AchievementsProps) {
  const [showAll, setShowAll] = useState(false);

  const badges = useMemo<Badge[]>(() => {
    const b: Badge[] = [];
    const maxStreak = Math.max(globalStats.bestCurrentStreak.length, globalStats.bestAllTimeStreak.length);
    const perfectWeeks = weeklyTrend.filter(w => w.rate === 100).length;

    // Completion milestones
    b.push({ id: 'first', emoji: '🎯', name: 'First Step', description: 'Complete your first habit', unlocked: totalCompletions >= 1, color: '#22c55e', rarity: 'common' });
    b.push({ id: 'ten', emoji: '🔟', name: 'Double Digits', description: 'Reach 10 completions', unlocked: totalCompletions >= 10, color: '#22c55e', rarity: 'common' });
    b.push({ id: 'fifty', emoji: '🎖️', name: 'Half Century', description: 'Reach 50 completions', unlocked: totalCompletions >= 50, color: '#3b82f6', rarity: 'rare' });
    b.push({ id: 'hundred', emoji: '💯', name: 'Centurion', description: 'Reach 100 completions', unlocked: totalCompletions >= 100, color: '#8b5cf6', rarity: 'rare' });
    b.push({ id: 'fivehundred', emoji: '🏅', name: 'Five Hundred Club', description: 'Reach 500 completions', unlocked: totalCompletions >= 500, color: '#f59e0b', rarity: 'epic' });
    b.push({ id: 'thousand', emoji: '👑', name: 'Millennial', description: 'Reach 1000 completions', unlocked: totalCompletions >= 1000, color: '#ec4899', rarity: 'legendary' });

    // Streak milestones
    b.push({ id: 'streak3', emoji: '🔥', name: 'Hat Trick', description: '3-day streak', unlocked: maxStreak >= 3, color: '#f97316', rarity: 'common' });
    b.push({ id: 'streak7', emoji: '🗓️', name: 'Full Week', description: '7-day streak', unlocked: maxStreak >= 7, color: '#f97316', rarity: 'rare' });
    b.push({ id: 'streak14', emoji: '⚡', name: 'Fortnight', description: '14-day streak', unlocked: maxStreak >= 14, color: '#f97316', rarity: 'rare' });
    b.push({ id: 'streak30', emoji: '🌙', name: 'Monthly Master', description: '30-day streak', unlocked: maxStreak >= 30, color: '#8b5cf6', rarity: 'epic' });
    b.push({ id: 'streak90', emoji: '💎', name: 'Quarter King', description: '90-day streak', unlocked: maxStreak >= 90, color: '#ec4899', rarity: 'legendary' });

    // Perfect day
    b.push({ id: 'perfect_day', emoji: '✨', name: 'Perfect Day', description: '100% completion in a day', unlocked: globalStats.todayRate === 100 && globalStats.todayTotal > 0, color: '#6366f1', rarity: 'common' });

    // Perfect week
    b.push({ id: 'perfect_week', emoji: '🌟', name: 'Perfect Week', description: '100% completion in a week', unlocked: perfectWeeks > 0, color: '#6366f1', rarity: 'rare' });

    // Consistency
    b.push({ id: 'consistent60', emoji: '📈', name: 'Consistent', description: 'Consistency score above 60', unlocked: globalStats.consistencyScore >= 60, color: '#22c55e', rarity: 'rare' });
    b.push({ id: 'consistent80', emoji: '🚀', name: 'Unstoppable', description: 'Consistency score above 80', unlocked: globalStats.consistencyScore >= 80, color: '#8b5cf6', rarity: 'epic' });

    // Multi-habit
    b.push({ id: 'multi3', emoji: '🎪', name: 'Juggler', description: 'Track 3+ habits', unlocked: totalHabits >= 3, color: '#06b6d4', rarity: 'common' });
    b.push({ id: 'multi5', emoji: '🎭', name: 'Multitasker', description: 'Track 5+ habits', unlocked: totalHabits >= 5, color: '#06b6d4', rarity: 'rare' });

    // All habits completing
    const allActive = habitBreakdown.filter(h => h.currentStreak > 0).length;
    b.push({ id: 'all_active', emoji: '🎯', name: 'All Engines On', description: 'All habits have active streaks', unlocked: allActive === totalHabits && totalHabits > 1, color: '#f59e0b', rarity: 'epic' });

    return b;
  }, [globalStats, habitBreakdown, weeklyTrend, totalCompletions, totalHabits]);

  const unlocked = badges.filter(b => b.unlocked);
  const locked = badges.filter(b => !b.unlocked);
  const displayBadges = showAll ? badges : [...unlocked, ...locked.slice(0, Math.max(0, 6 - unlocked.length))];

  const rarityBorder = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'border-pink-200 bg-gradient-to-br from-pink-50 to-amber-50 dark:border-pink-500/30 dark:bg-gradient-to-br dark:from-pink-500/10 dark:to-amber-500/10';
      case 'epic': return 'border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 dark:border-violet-500/30 dark:bg-gradient-to-br dark:from-violet-500/10 dark:to-indigo-500/10';
      case 'rare': return 'border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 dark:border-blue-500/30 dark:bg-gradient-to-br dark:from-blue-500/10 dark:to-cyan-500/10';
      default: return 'border-gray-200 dark:border-[#1c1c1c] bg-gray-50 dark:bg-[#111111]';
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <p className="card-label mb-0">Achievements</p>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded-md tabular-nums">
            {unlocked.length}/{badges.length}
          </span>
        </div>
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-[11px] text-indigo-600 font-semibold hover:text-indigo-700 transition-colors"
        >
          {showAll ? 'Show less' : 'View all'}
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
            style={{ width: `${(unlocked.length / badges.length) * 100}%` }}
          />
        </div>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-medium">
          {unlocked.length === badges.length
            ? 'All achievements unlocked! You\'re incredible!'
            : `${badges.length - unlocked.length} more to unlock`
          }
        </p>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {displayBadges.map(badge => (
          <div
            key={badge.id}
            className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 cursor-default ${
              badge.unlocked
                ? `${rarityBorder(badge.rarity)} hover:shadow-md dark:hover:shadow-none hover:-translate-y-0.5`
                : 'border-gray-100 dark:border-[#141414] bg-gray-50/50 dark:bg-white/[0.02] opacity-40'
            }`}
            title={badge.description}
          >
            <span className={`text-xl transition-transform duration-200 ${
              badge.unlocked ? 'hover:scale-125' : 'grayscale'
            }`}>
              {badge.unlocked ? badge.emoji : '🔒'}
            </span>
            <span className={`text-[9px] font-semibold text-center leading-tight ${
              badge.unlocked ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'
            }`}>
              {badge.name}
            </span>
            {badge.unlocked && badge.rarity !== 'common' && (
              <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
                badge.rarity === 'legendary' ? 'bg-pink-400' :
                badge.rarity === 'epic' ? 'bg-violet-400' : 'bg-blue-400'
              }`}>
                <div className="w-full h-full rounded-full animate-ping opacity-30" style={{
                  backgroundColor: badge.rarity === 'legendary' ? '#ec4899' : badge.rarity === 'epic' ? '#8b5cf6' : '#3b82f6'
                }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
