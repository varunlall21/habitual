import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface DayOfWeekChartProps {
  rates: number[];
  habitColor: string;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DayOfWeekChart({ rates, habitColor }: DayOfWeekChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridStroke = isDark ? 'rgba(255,255,255,0.07)' : '#f1f2f4';
  const axisFill = isDark ? '#4b5563' : '#9ca3af';
  const data = DAY_LABELS.map((label, i) => ({
    day: label,
    rate: Math.round(rates[i]),
  }));

  const maxRate = Math.max(...data.map(d => d.rate), 1);

  return (
    <div className="card p-5">
      <p className="card-label">Performance by Day</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: axisFill }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: axisFill }} axisLine={false} tickLine={false} domain={[0, 100]} />
            <Tooltip formatter={(value) => [`${value}%`, 'Rate']} />
            <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={28}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={habitColor}
                  fillOpacity={0.4 + (entry.rate / maxRate) * 0.6}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
