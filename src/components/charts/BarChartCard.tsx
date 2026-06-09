import { memo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './charts.scss';

export interface BarDatum {
  name: string;
  value: number;
}

interface BarChartCardProps {
  title: string;
  data: BarDatum[];
  valueLabel: string;
  emptyMessage?: string;
}

export const BarChartCard = memo(({ title, data, valueLabel, emptyMessage = 'No data yet' }: BarChartCardProps) => (
  <div className="chart-card">
    <h3 className="chart-card__title">{title}</h3>

    {data.length > 0 ? (
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: 'var(--color-card-bg-raised)' }}
            formatter={(value) => [value ?? '—', valueLabel]}
            contentStyle={{
              background: 'var(--color-card-bg-raised)',
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              color: 'var(--color-text-primary)',
            }}
            itemStyle={{ color: 'var(--color-text-primary)' }}
            labelStyle={{ color: 'var(--color-text-primary)' }}
          />
          <Bar dataKey="value" style={{ fill: 'var(--chart-line-secondary)' }} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    ) : (
      <div className="chart-card__empty">{emptyMessage}</div>
    )}
  </div>
));
