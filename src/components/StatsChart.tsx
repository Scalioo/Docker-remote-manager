import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

interface StatsChartProps {
  data: number[];
  color: string;
  max?: number;
}

export function StatsChart({ data, color }: StatsChartProps) {
  const chartData = data.map((value, index) => ({ index, value }));

  return (
    <div className="w-full h-10 mt-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#grad-${color.replace('#', '')})`}
            dot={false}
            isAnimationActive={false}
          />
          <Tooltip
            contentStyle={{
              background: '#18181b',
              border: '1px solid #3f3f46',
              borderRadius: '6px',
              fontSize: '10px',
              color: '#fafafa',
              padding: '2px 6px',
            }}
            formatter={(v: any) => [parseFloat(v).toFixed(1), '']}
            labelFormatter={() => ''}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
