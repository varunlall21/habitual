import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendPoint } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import AnimatedNumber from '../ui/AnimatedNumber';

interface MonthlyTrendChartProps {
  data: TrendPoint[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload as TrendPoint;

  return (
    <div className="bg-white dark:bg-[#0a0a0a] rounded-xl shadow-lg border border-gray-100 dark:border-[#141414] px-4 py-3 min-w-[160px]">
      <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-2">{label}</p>
      <div className="flex items-baseline gap-1.5 mb-1.5">
        <span className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums">{point.rate}%</span>
        <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">completion</span>
      </div>
      <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400">
        <span className="tabular-nums">
          <span className="font-bold text-violet-600">{point.count}</span> done
        </span>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <span className="tabular-nums">
          <span className="font-bold text-gray-600 dark:text-gray-400">{point.total}</span> total
        </span>
      </div>
    </div>
  );
}

function CustomDot({ cx, cy, index, data }: any) {
  const isLast = index === data.length - 1;
  return (
    <g>
      {isLast && (
        <circle cx={cx} cy={cy} r={8} fill="#8b5cf6" fillOpacity={0.15}>
          <animate attributeName="r" values="6;10;6" dur="2s" repeatCount="indefinite" />
          <animate attributeName="fill-opacity" values="0.2;0.05;0.2" dur="2s" repeatCount="indefinite" />
        </circle>
      )}
      <circle
        cx={cx} cy={cy}
        r={isLast ? 5 : 3.5}
        fill="white"
        stroke="#8b5cf6"
        strokeWidth={isLast ? 2.5 : 2}
      />
    </g>
  );
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const avg = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.rate, 0) / data.length) : 0;

  // Month-over-month trend
  const lastTwo = data.slice(-2);
  const change = lastTwo.length === 2 ? lastTwo[1].rate - lastTwo[0].rate : 0;
  const latestRate = data.length > 0 ? data[data.length - 1].rate : 0;

  // Find best and worst months
  const best = data.reduce((a, b) => (b.rate > a.rate ? b : a), data[0]);
  const worst = data.reduce((a, b) => (b.rate < a.rate ? b : a), data[0]);

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-1">
        <div>
          <p className="card-label mb-1">Monthly Trend</p>
          <div className="flex items-baseline gap-2">
            <AnimatedNumber value={latestRate} suffix="%" className="text-xl font-extrabold text-gray-900 dark:text-gray-100 tabular-nums" />
            {change !== 0 && (
              <span className={`flex items-center gap-0.5 text-[11px] font-bold ${
                change > 0 ? 'text-emerald-600' : 'text-red-500'
              }`}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"
                  style={{ transform: change < 0 ? 'rotate(180deg)' : undefined }}>
                  <path d="M5 2L8.5 7H1.5L5 2Z" />
                </svg>
                {Math.abs(change)}%
              </span>
            )}
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">This month vs last</p>
        </div>
        <div className="text-right space-y-1">
          <div>
            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-medium">Best</p>
            <p className="text-[11px] font-bold text-emerald-600 tabular-nums">
              {best ? `${best.rate}% (${best.label})` : '-'}
            </p>
          </div>
          <div>
            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-medium">6mo avg</p>
            <p className="text-[11px] font-bold text-gray-600 dark:text-gray-400 tabular-nums">{avg}%</p>
          </div>
        </div>
      </div>

      <div className="h-48 mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.25} />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.07)' : '#f1f2f4'} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: isDark ? '#4b5563' : '#9ca3af', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: isDark ? '#4b5563' : '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={avg} stroke={isDark ? 'rgba(255,255,255,0.1)' : '#e5e7eb'} strokeDasharray="4 4" strokeWidth={1} />
            <Area
              type="monotone"
              dataKey="rate"
              stroke="#8b5cf6"
              strokeWidth={2.5}
              fill="url(#monthlyGradient)"
              dot={(props: any) => <CustomDot {...props} data={data} />}
              activeDot={{
                r: 6,
                fill: '#8b5cf6',
                stroke: 'white',
                strokeWidth: 2.5,
              }}
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
