import { HeatmapCell } from '../../types';
import { parseDateKey, getDayOfWeekISO, format } from '../../lib/dates';
import { useState, useRef, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import AnimatedNumber from '../ui/AnimatedNumber';
import { startOfISOWeek, addWeeks, addDays, startOfYear, endOfYear, startOfMonth, endOfMonth, subMonths } from 'date-fns';

interface HeatMapProps {
  getHeatmapData: (startDate?: Date, endDate?: Date) => HeatmapCell[];
}

type RangeMode = 'last12' | 'thisYear' | 'lastYear' | 'month';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function HeatMap({ getHeatmapData }: HeatMapProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const today = new Date();
  const [tooltip, setTooltip] = useState<{ cell: HeatmapCell | null; date: string; x: number; y: number } | null>(null);
  const [rangeMode, setRangeMode] = useState<RangeMode>('last12');
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedMonthYear, setSelectedMonthYear] = useState(today.getFullYear());
  const containerRef = useRef<HTMLDivElement>(null);

  const { rangeStart, rangeEnd, gridEnd, rangeLabel } = useMemo(() => {
    const thisYear = today.getFullYear();
    switch (rangeMode) {
      case 'thisYear':
        return {
          rangeStart: startOfYear(new Date(thisYear, 0, 1)),
          rangeEnd: today,
          gridEnd: endOfYear(new Date(thisYear, 0, 1)), // full year grid
          rangeLabel: `${thisYear}`,
        };
      case 'lastYear':
        return {
          rangeStart: startOfYear(new Date(thisYear - 1, 0, 1)),
          rangeEnd: endOfYear(new Date(thisYear - 1, 0, 1)),
          gridEnd: endOfYear(new Date(thisYear - 1, 0, 1)),
          rangeLabel: `${thisYear - 1}`,
        };
      case 'month': {
        const monthDate = new Date(selectedMonthYear, selectedMonth, 1);
        return {
          rangeStart: startOfMonth(monthDate),
          rangeEnd: endOfMonth(monthDate) > today ? today : endOfMonth(monthDate),
          gridEnd: endOfMonth(monthDate),
          rangeLabel: format(monthDate, 'MMMM yyyy'),
        };
      }
      default:
        return {
          rangeStart: undefined as Date | undefined,
          rangeEnd: undefined as Date | undefined,
          gridEnd: undefined as Date | undefined,
          rangeLabel: 'Last 12 months',
        };
    }
  }, [rangeMode, selectedMonth, selectedMonthYear]);

  const data = useMemo(
    () => getHeatmapData(rangeStart, rangeEnd),
    [getHeatmapData, rangeStart, rangeEnd]
  );

  const cellMap = useMemo(() => {
    const map: Record<string, HeatmapCell> = {};
    for (const cell of data) map[cell.date] = cell;
    return map;
  }, [data]);

  // Grid covers full range including future dates for year views
  const gridStartDate = useMemo(() => {
    if (rangeStart) return startOfISOWeek(rangeStart);
    if (data.length === 0) return startOfISOWeek(today);
    return startOfISOWeek(parseDateKey(data[0].date));
  }, [data, rangeStart]);

  const gridEndDate = useMemo(() => {
    if (gridEnd) return gridEnd;
    if (data.length === 0) return today;
    return parseDateKey(data[data.length - 1].date);
  }, [data, gridEnd]);

  const todayStr = format(today, 'yyyy-MM-dd');

  const weeks = useMemo(() => {
    const result: { date: string; dow: number }[][] = [];
    let weekStart = gridStartDate;
    const maxDate = format(gridEndDate, 'yyyy-MM-dd');
    while (format(weekStart, 'yyyy-MM-dd') <= maxDate) {
      const week: { date: string; dow: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(weekStart, d);
        week.push({ date: format(day, 'yyyy-MM-dd'), dow: d });
      }
      result.push(week);
      weekStart = addWeeks(weekStart, 1);
    }
    return result;
  }, [gridStartDate, gridEndDate]);

  const monthLabels = useMemo(() => {
    const labels: { label: string; col: number }[] = [];
    let lastMonth = '';
    for (let w = 0; w < weeks.length; w++) {
      const firstDay = weeks[w][0].date;
      const month = format(parseDateKey(firstDay), 'MMM');
      if (month !== lastMonth) {
        labels.push({ label: month, col: w });
        lastMonth = month;
      }
    }
    return labels;
  }, [weeks]);

  const numWeeks = weeks.length;

  const getColor = (cell: HeatmapCell | undefined) => {
    if (!cell || cell.total === 0) return isDark ? 'empty' : '#ebedf0';
    const ratio = cell.count / cell.total;
    if (ratio === 0) return isDark ? 'empty' : '#ebedf0';
    if (ratio <= 0.25) return isDark ? '#1a1040' : '#c6d8ff';
    if (ratio <= 0.5) return isDark ? '#2d1a6e' : '#9cb4ff';
    if (ratio <= 0.75) return isDark ? '#4338ca' : '#6e8efb';
    return isDark ? '#6366f1' : '#4f46e5';
  };

  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  const handleMouseEnter = (date: string, cell: HeatmapCell | undefined, e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const cellRect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      cell: cell || null,
      date,
      x: cellRect.left - containerRect.left + cellRect.width / 2,
      y: cellRect.top - containerRect.top - 8,
    });
  };

  const totalContributions = data.reduce((sum, cell) => sum + cell.count, 0);

  const navigateMonth = (dir: 'prev' | 'next') => {
    const d = new Date(selectedMonthYear, selectedMonth + (dir === 'next' ? 1 : -1), 1);
    setSelectedMonth(d.getMonth());
    setSelectedMonthYear(d.getFullYear());
  };

  // Determine out-of-range for grid boundaries (not data — we show the full grid)
  const rangeStartStr = rangeStart ? format(rangeStart, 'yyyy-MM-dd') : undefined;
  const rangeGridEndStr = gridEnd ? format(gridEnd, 'yyyy-MM-dd') : undefined;

  return (
    <div className="card p-5 pb-4" ref={containerRef} style={{ position: 'relative' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            <AnimatedNumber value={totalContributions} /> completions
          </p>
          <p className="text-[13px] font-semibold text-gray-700 dark:text-gray-300 mt-0.5">{rangeLabel}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 bg-gray-100/80 dark:bg-[#111111]/80 rounded-lg p-0.5">
            {[
              { key: 'last12' as RangeMode, label: '12M' },
              { key: 'thisYear' as RangeMode, label: String(today.getFullYear()) },
              { key: 'lastYear' as RangeMode, label: String(today.getFullYear() - 1) },
              { key: 'month' as RangeMode, label: 'Month' },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={() => setRangeMode(opt.key)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                  rangeMode === opt.key
                    ? 'bg-white dark:bg-[#0a0a0a] text-gray-900 dark:text-gray-100 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {rangeMode === 'month' && (
            <div className="flex items-center gap-0.5 ml-1">
              <button onClick={() => navigateMonth('prev')} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M10 4L6 8L10 12" /></svg>
              </button>
              <select
                value={`${selectedMonthYear}-${selectedMonth}`}
                onChange={e => { const [y, m] = e.target.value.split('-').map(Number); setSelectedMonthYear(y); setSelectedMonth(m); }}
                className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 bg-transparent border-none focus:outline-none cursor-pointer px-1 py-1"
              >
                {Array.from({ length: 24 }, (_, i) => {
                  const d = subMonths(today, i);
                  return <option key={i} value={`${d.getFullYear()}-${d.getMonth()}`}>{MONTH_NAMES[d.getMonth()]} {d.getFullYear()}</option>;
                })}
              </select>
              <button onClick={() => navigateMonth('next')} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-all active:scale-95">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 4L10 8L6 12" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Graph */}
      <div className="overflow-x-auto pb-1">
        <div style={{ minWidth: Math.max(numWeeks * 15 + 32, 200) }}>
          <div className="flex ml-8 mb-1">
            {monthLabels.map((m, i) => {
              const nextCol = i < monthLabels.length - 1 ? monthLabels[i + 1].col : numWeeks;
              const span = nextCol - m.col;
              return (
                <div key={`${m.label}-${m.col}`} className="text-[10px] text-gray-500 dark:text-gray-400 font-medium" style={{ width: span * 15, minWidth: span * 15 }}>
                  {span >= 2 ? m.label : ''}
                </div>
              );
            })}
          </div>

          <div className="flex gap-0">
            <div className="flex flex-col gap-[3px] mr-1.5 shrink-0 w-7">
              {dayLabels.map((label, i) => (
                <div key={i} className="h-[12px] flex items-center">
                  <span className="text-[9px] text-gray-400 dark:text-gray-500 font-medium">{label}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-[3px]">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-[3px]">
                  {week.map((day, di) => {
                    const isOutOfRange = rangeStartStr && rangeGridEndStr
                      ? day.date < rangeStartStr || day.date > rangeGridEndStr
                      : false;

                    if (isOutOfRange) {
                      return <div key={di} className="w-[12px] h-[12px]" />;
                    }

                    const cell = cellMap[day.date];
                    const isFutureDay = day.date > todayStr;

                    const color = isFutureDay ? 'future' : getColor(cell);
                    const isEmpty = color === 'empty';
                    const isFuture = color === 'future';

                    return (
                      <div
                        key={di}
                        className={`w-[12px] h-[12px] rounded-[2px] transition-all duration-100 cursor-default ${
                          !isFutureDay ? 'hover:ring-[1.5px] hover:ring-gray-400 hover:ring-offset-1' : ''
                        }`}
                        style={{
                          backgroundColor: isFuture
                            ? (isDark ? 'transparent' : '#f9fafb')
                            : isEmpty
                            ? 'transparent'
                            : color,
                          border: isFuture
                            ? `1px dashed ${isDark ? '#222' : '#e5e7eb'}`
                            : isEmpty
                            ? '1px solid rgba(255,255,255,0.06)'
                            : undefined,
                        }}
                        onMouseEnter={(e) => handleMouseEnter(day.date, cell, e)}
                        onMouseLeave={() => setTooltip(null)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between mt-2.5">
        <div className="flex items-center gap-1.5">
          {(rangeMode === 'thisYear' || rangeMode === 'lastYear') && (
            <div className="flex items-center gap-1">
              <div className="w-[12px] h-[12px] rounded-[2px] border border-dashed border-gray-300 dark:border-[#1c1c1c]" style={{ backgroundColor: isDark ? '#050505' : '#f9fafb' }} />
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Future</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-[3px]">
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mr-1">Less</span>
          {(isDark
            ? ['empty', '#1a1040', '#2d1a6e', '#4338ca', '#6366f1']
            : ['#ebedf0', '#c6d8ff', '#9cb4ff', '#6e8efb', '#4f46e5']
          ).map((color, i) => (
            <div
              key={i}
              className="w-[12px] h-[12px] rounded-[2px]"
              style={{
                backgroundColor: color === 'empty' ? 'transparent' : color,
                border: color === 'empty' ? '1px solid rgba(255,255,255,0.06)' : undefined,
              }}
            />
          ))}
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium ml-1">More</span>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="tooltip absolute -translate-x-1/2 -translate-y-full" style={{ left: tooltip.x, top: tooltip.y }}>
          {tooltip.cell ? (
            <>
              <strong>{tooltip.cell.count} completion{tooltip.cell.count !== 1 ? 's' : ''}</strong>
              <span className="text-gray-400 ml-1">on {format(parseDateKey(tooltip.date), 'EEEE, MMM d, yyyy')}</span>
            </>
          ) : (
            <span className="text-gray-400">{format(parseDateKey(tooltip.date), 'EEEE, MMM d, yyyy')}{tooltip.date > todayStr ? ' (future)' : ''}</span>
          )}
        </div>
      )}
    </div>
  );
}
