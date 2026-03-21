import { useState, useEffect, useRef } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, getDay, addDays } from 'date-fns';

interface Holiday {
  date: string; // MM-DD
  name: string;
  type: 'public' | 'festival';
}

// Indian gazetted holidays & major festivals — 2026 verified dates
// Sources: timeanddate.com, publicholidays.in, drikpanchang.com
// Islamic dates subject to moon sighting (±1 day)
const HOLIDAYS: Holiday[] = [
  // ── National / Gazetted Holidays ──
  { date: '01-26', name: 'Republic Day', type: 'public' },
  { date: '04-14', name: 'Dr. Ambedkar Jayanti', type: 'public' },
  { date: '05-01', name: 'Buddha Purnima (Vesak)', type: 'public' },
  { date: '08-15', name: 'Independence Day', type: 'public' },
  { date: '10-02', name: 'Gandhi Jayanti', type: 'public' },
  { date: '12-25', name: 'Christmas Day', type: 'public' },
  { date: '04-03', name: 'Good Friday', type: 'public' },

  // ── Hindu Festivals ──
  { date: '01-14', name: 'Makar Sankranti / Pongal', type: 'festival' },
  { date: '02-15', name: 'Maha Shivaratri', type: 'festival' },
  { date: '03-03', name: 'Holika Dahan', type: 'festival' },
  { date: '03-04', name: 'Holi', type: 'festival' },
  { date: '03-19', name: 'Ugadi / Gudi Padwa / Chaitra Navratri', type: 'festival' },
  { date: '03-26', name: 'Ram Navami', type: 'festival' },
  { date: '04-05', name: 'Easter Sunday', type: 'festival' },
  { date: '04-14', name: 'Baisakhi / Vaisakhi', type: 'festival' },
  { date: '08-28', name: 'Raksha Bandhan', type: 'festival' },
  { date: '09-04', name: 'Janmashtami', type: 'festival' },
  { date: '09-14', name: 'Ganesh Chaturthi', type: 'festival' },
  { date: '10-11', name: 'Sharad Navratri Begins', type: 'festival' },
  { date: '10-20', name: 'Dussehra / Vijayadashami', type: 'festival' },
  { date: '11-08', name: 'Diwali / Deepavali', type: 'festival' },
  { date: '11-09', name: 'Govardhan Puja', type: 'festival' },
  { date: '11-11', name: 'Bhai Dooj', type: 'festival' },
  { date: '11-15', name: 'Chhath Puja', type: 'festival' },

  // ── Jain / Buddhist / Sikh ──
  { date: '01-05', name: 'Guru Gobind Singh Jayanti', type: 'festival' },
  { date: '03-31', name: 'Mahavir Jayanti', type: 'festival' },
  { date: '11-24', name: 'Guru Nanak Jayanti', type: 'festival' },

  // ── Islamic Festivals (2026, subject to moon sighting) ──
  { date: '03-21', name: 'Eid ul-Fitr (Ramzan Eid)', type: 'festival' },
  { date: '05-27', name: 'Eid ul-Adha (Bakrid)', type: 'festival' },
  { date: '06-26', name: 'Muharram / Ashura', type: 'festival' },
  { date: '08-26', name: 'Milad-un-Nabi (Eid-e-Milad)', type: 'festival' },

  // ── Other ──
  { date: '01-01', name: 'New Year\'s Day', type: 'festival' },
  { date: '12-31', name: 'New Year\'s Eve', type: 'festival' },
];

interface CalendarPopupProps {
  onClose: () => void;
}

export default function CalendarPopup({ onClose }: CalendarPopupProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [visible, setVisible] = useState(false);
  const [hoveredHoliday, setHoveredHoliday] = useState<Holiday | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 150);
  };

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  // Build calendar grid — start from Sunday
  const startDow = getDay(monthStart); // 0=Sun
  const gridStart = addDays(monthStart, -startDow);

  const days: Date[] = [];
  let d = gridStart;
  while (days.length < 42) {
    days.push(d);
    d = addDays(d, 1);
  }

  const getHolidaysForDate = (date: Date): Holiday[] => {
    const mmdd = format(date, 'MM-dd');
    return HOLIDAYS.filter(h => h.date === mmdd);
  };

  const monthHolidays = HOLIDAYS.filter(h => {
    const mm = h.date.split('-')[0];
    return mm === format(currentMonth, 'MM');
  }).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div
      ref={popupRef}
      className={`absolute top-full right-0 mt-2 bg-white dark:bg-[#0a0a0a] rounded-2xl shadow-2xl dark:shadow-[0_25px_50px_rgba(0,0,0,0.5)] border border-gray-200/80 dark:border-[#1c1c1c]/80 z-[100] w-[340px] transition-all duration-150 origin-top-right ${
        visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}
    >
      {/* Month nav */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M10 4L6 8L10 12" /></svg>
        </button>
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 4L10 8L6 12" /></svg>
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 px-4 mb-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 px-4 gap-y-0.5">
        {days.map((day, i) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
          const isToday = dateStr === todayStr;
          const holidays = getHolidaysForDate(day);
          const hasHoliday = holidays.length > 0;
          const isPublicHoliday = holidays.some(h => h.type === 'public');

          return (
            <div
              key={i}
              className="relative flex items-center justify-center"
              onMouseEnter={() => hasHoliday ? setHoveredHoliday(holidays[0]) : setHoveredHoliday(null)}
              onMouseLeave={() => setHoveredHoliday(null)}
            >
              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-medium transition-all ${
                  isToday
                    ? 'bg-indigo-600 text-white font-bold'
                    : isCurrentMonth
                      ? isPublicHoliday
                        ? 'text-red-500 font-semibold'
                        : hasHoliday
                          ? 'text-orange-500 font-semibold'
                          : 'text-gray-700 dark:text-gray-300'
                      : 'text-gray-300 dark:text-gray-600'
                }`}
              >
                {day.getDate()}
              </div>
              {hasHoliday && isCurrentMonth && (
                <div className={`absolute bottom-0 w-1 h-1 rounded-full ${
                  isPublicHoliday ? 'bg-red-400' : 'bg-orange-400'
                }`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Hovered holiday tooltip */}
      {hoveredHoliday && (
        <div className="mx-4 mt-1 px-3 py-1.5 bg-gray-50 dark:bg-[#050505] rounded-lg text-xs text-gray-600 dark:text-gray-400 font-medium border border-gray-100 dark:border-[#141414]">
          <span className={hoveredHoliday.type === 'public' ? 'text-red-500' : 'text-orange-500'}>
            {hoveredHoliday.type === 'public' ? 'Holiday' : 'Festival'}
          </span>
          {' — '}
          {hoveredHoliday.name}
        </div>
      )}

      {/* Monthly holiday list */}
      {monthHolidays.length > 0 && (
        <div className="px-4 pt-2.5 pb-3 border-t border-gray-100 dark:border-[#141414] mt-2.5">
          <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
            This Month
          </p>
          <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
            {monthHolidays.map((h, i) => (
              <div key={i} className="flex items-center gap-2.5 text-xs">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  h.type === 'public' ? 'bg-red-400' : 'bg-orange-400'
                }`} />
                <span className="text-gray-500 dark:text-gray-400 font-medium w-10 shrink-0">
                  {h.date.split('-')[1]}
                </span>
                <span className="text-gray-700 dark:text-gray-300 font-medium truncate">{h.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 pb-3 pt-1">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Public Holiday</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Festival</span>
        </div>
      </div>
    </div>
  );
}
