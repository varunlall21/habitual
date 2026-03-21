import { formatDayLabel, formatDayNumber, isToday } from '../../lib/dates';

interface DateHeaderProps {
  days: Date[];
}

export default function DateHeader({ days }: DateHeaderProps) {
  return (
    <div
      className="grid items-end gap-1.5 pb-2"
      style={{ gridTemplateColumns: `minmax(120px, 180px) repeat(${days.length}, minmax(28px, 1fr)) 64px` }}
    >
      <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider pl-1">
        Habit
      </div>
      {days.map((day, i) => {
        const today = isToday(day);
        return (
          <div
            key={i}
            className={`flex flex-col items-center gap-0.5 py-1 rounded-lg transition-colors ${
              today ? 'bg-indigo-50 dark:bg-indigo-500/10' : ''
            }`}
          >
            <span className={`text-[10px] uppercase tracking-wide leading-none ${
              today ? 'text-indigo-600 font-semibold' : 'text-gray-400 dark:text-gray-500'
            }`}>
              {formatDayLabel(day)}
            </span>
            <span className={`text-[11px] leading-none font-medium ${
              today
                ? 'bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]'
                : 'text-gray-500 dark:text-gray-400'
            }`}>
              {formatDayNumber(day)}
            </span>
          </div>
        );
      })}
      <div className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center">
        Rate
      </div>
    </div>
  );
}
