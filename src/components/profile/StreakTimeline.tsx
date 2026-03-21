import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDateKey, getDaysInRange, parseDateKey, format } from '../../lib/dates';
import { useTheme } from '../../context/ThemeContext';

interface StreakTimelineProps {
  createdAt: string;
  habitColor: string;
  completions: Record<string, boolean>;
  habitId: string;
}

export default function StreakTimeline({ createdAt, habitColor, completions, habitId }: StreakTimelineProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridStroke = isDark ? 'rgba(255,255,255,0.07)' : '#f1f2f4';
  const axisFill = isDark ? '#4b5563' : '#9ca3af';

  const today = new Date();
  const created = parseDateKey(createdAt);
  const allDays = getDaysInRange(created, today);

  const data: { label: string; streak: number }[] = [];
  let currentStreak = 0;

  for (let i = 0; i < allDays.length; i++) {
    const dateKey = formatDateKey(allDays[i]);
    if (completions[`${habitId}:${dateKey}`]) {
      currentStreak++;
    } else {
      currentStreak = 0;
    }

    if (i % 7 === 6 || i === allDays.length - 1) {
      data.push({
        label: format(allDays[i], 'MMM d'),
        streak: currentStreak,
      });
    }
  }

  return (
    <div className="card p-5">
      <p className="card-label">Streak Over Time</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id={`streakGrad-${habitId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={habitColor} stopOpacity={0.2} />
                <stop offset="95%" stopColor={habitColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: axisFill }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: axisFill }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(value) => [`${value} days`, 'Streak']} />
            <Area type="monotone" dataKey="streak" stroke={habitColor} strokeWidth={2} fill={`url(#streakGrad-${habitId})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
