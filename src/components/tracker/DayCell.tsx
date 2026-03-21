import { useState } from 'react';

interface DayCellProps {
  completed: boolean;
  color: string;
  disabled: boolean;
  future: boolean;
  isToday: boolean;
  isRestDay: boolean;
  dateLabel: string;
  onClick: () => void;
  onToggleRestDay: () => void;
}

export default function DayCell({ completed, color, disabled, future, isToday, isRestDay, dateLabel, onClick, onToggleRestDay }: DayCellProps) {
  const [ripple, setRipple] = useState(false);

  // Only truly disabled: dates before the habit was created
  if (disabled) {
    return (
      <div className="h-11 flex items-center justify-center">
        <div className="w-full h-full rounded-lg bg-gray-50/50 dark:bg-white/[0.02]" />
      </div>
    );
  }

  const handleClick = () => {
    setRipple(true);
    setTimeout(() => setRipple(false), 400);
    onClick();
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onToggleRestDay();
  };

  // Rest day visual (not completed)
  if (isRestDay && !completed) {
    return (
      <button
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        title={`${dateLabel} — Rest day (right-click to remove)`}
        className={`
          h-11 w-full rounded-lg relative overflow-hidden
          transition-all duration-200 ease-out cursor-pointer
          bg-amber-50/60 dark:bg-amber-500/5 border border-dashed border-amber-300 dark:border-amber-500/30
          hover:bg-amber-100/60 dark:hover:bg-amber-500/10 active:scale-95
          ${isToday ? 'ring-2 ring-offset-1' : ''}
        `}
        style={isToday ? { ['--tw-ring-color' as string]: '#f59e0b' } : undefined}
      >
        {/* Pause icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-amber-400 dark:text-amber-500/70">
            <rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor" />
            <rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor" />
          </svg>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      title={`${dateLabel}${isRestDay ? ' — Rest day' : ''} (right-click for rest day)`}
      className={`
        h-11 w-full rounded-lg relative overflow-hidden
        transition-all duration-200 ease-out cursor-pointer
        ${isToday ? 'ring-2 ring-offset-1' : ''}
        ${completed
          ? 'shadow-sm hover:shadow-md hover:scale-[1.05] active:scale-95'
          : future
          ? 'bg-gray-50/60 dark:bg-white/[0.02] border border-dashed border-gray-200 dark:border-[#1c1c1c] hover:bg-gray-100 dark:hover:bg-white/5 hover:border-gray-300 dark:hover:border-[#252525] active:scale-95'
          : 'bg-gray-50 dark:bg-[#050505] hover:bg-gray-100 dark:hover:bg-white/5 border border-gray-100 dark:border-[#141414] hover:border-gray-200 dark:hover:border-[#1c1c1c] active:scale-95'
        }
      `}
      style={
        completed
          ? { backgroundColor: color, ['--tw-ring-color' as string]: isToday ? color : undefined }
          : isToday
          ? { ['--tw-ring-color' as string]: '#6366f1' }
          : undefined
      }
    >
      {completed && (
        <svg className="w-5 h-5 text-white/90 absolute inset-0 m-auto" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      )}
      {!completed && isToday && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        </div>
      )}
      {ripple && (
        <span
          className="absolute inset-0 animate-ping rounded-lg opacity-30"
          style={{ backgroundColor: completed ? 'white' : color }}
        />
      )}
    </button>
  );
}
