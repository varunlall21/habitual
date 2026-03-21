import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import CalendarPopup from './CalendarPopup';
import ReminderPopup from './ReminderPopup';

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isProfile = location.pathname.startsWith('/habit/');
  const [showCalendar, setShowCalendar] = useState(false);
  const [showReminders, setShowReminders] = useState(false);

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const handleLogoClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#000000]/90 backdrop-blur-md border-b border-gray-200/60 dark:border-[#141414]/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {isProfile ? (
            <button
              onClick={() => navigate('/')}
              className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 active:scale-95"
              aria-label="Back to dashboard"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 10H5M5 10L10 5M5 10L10 15" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleLogoClick}
              className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm dark:shadow-indigo-500/20 cursor-pointer active:scale-95 transition-transform"
              aria-label="Scroll to top"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M4 8L7 11L12 5" />
              </svg>
            </button>
          )}
          <h1
            className="text-base font-bold text-gray-900 dark:text-gray-100 cursor-pointer tracking-tight"
            onClick={handleLogoClick}
          >
            Habitual
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-2 rounded-xl transition-all active:scale-95 hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-amber-400"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="10" cy="10" r="4" />
                <path d="M10 2V4" />
                <path d="M10 16V18" />
                <path d="M4.22 4.22L5.64 5.64" />
                <path d="M14.36 14.36L15.78 15.78" />
                <path d="M2 10H4" />
                <path d="M16 10H18" />
                <path d="M4.22 15.78L5.64 14.36" />
                <path d="M14.36 5.64L15.78 4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>

          {/* Reminder toggle */}
          <div className="relative">
            <button
              onClick={() => { setShowReminders(!showReminders); setShowCalendar(false); }}
              className={`p-2 rounded-xl transition-all active:scale-95 ${
                showReminders
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
              aria-label="Open reminders"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="3" width="12" height="15" rx="2" />
                <path d="M8 7H12" />
                <path d="M8 10H12" />
                <path d="M8 13H10" />
              </svg>
            </button>
            {showReminders && (
              <ReminderPopup onClose={() => setShowReminders(false)} />
            )}
          </div>

          {!isProfile && (
            <div className="relative flex items-center gap-3">
              {/* Prominent date display */}
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">{dayName}</span>
                <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 leading-tight">{dateStr}</span>
              </div>

              {/* Calendar button */}
              <button
                onClick={() => { setShowCalendar(!showCalendar); setShowReminders(false); }}
                className={`p-2 rounded-xl transition-all active:scale-95 ${
                  showCalendar
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
                aria-label="Open calendar"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="14" height="14" rx="2" />
                  <path d="M3 8H17" />
                  <path d="M7 2V5" />
                  <path d="M13 2V5" />
                  <circle cx="7" cy="12" r="0.5" fill="currentColor" />
                  <circle cx="10" cy="12" r="0.5" fill="currentColor" />
                  <circle cx="13" cy="12" r="0.5" fill="currentColor" />
                  <circle cx="7" cy="15" r="0.5" fill="currentColor" />
                  <circle cx="10" cy="15" r="0.5" fill="currentColor" />
                </svg>
              </button>

              {showCalendar && (
                <CalendarPopup onClose={() => setShowCalendar(false)} />
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
