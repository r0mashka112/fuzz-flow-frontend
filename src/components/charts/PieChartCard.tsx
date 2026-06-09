import { memo } from 'react';
import { Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts';
import type { PieSectorShapeProps } from 'recharts';
import './charts.scss';

const PALETTE = ['#cffb66', '#1c8c6e', '#5fd9b4', '#f5a623', '#f0506e', '#4f7cff', '#9298ad'];

export interface PieDatum {
  name: string;
  value: number;
}

interface PieChartCardProps {
  title: string;
  data: PieDatum[];
  emptyMessage?: string;
}

export const PieChartCard = memo(({ title, data, emptyMessage = 'No data yet' }: PieChartCardProps) => {
  const hasData = data.some((item) => item.value > 0);

  return (
    <div className="chart-card">
      <h3 className="chart-card__title">{title}</h3>

      {hasData ? (
        <>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={3}
                shape={(props: PieSectorShapeProps, index: number) => (
                  <Sector {...props} style={{ fill: PALETTE[index % PALETTE.length], stroke: 'none' }} />
                )}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--color-card-bg-raised)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 12,
                  color: 'var(--color-text-primary)',
                }}
                itemStyle={{ color: 'var(--color-text-primary)' }}
                labelStyle={{ color: 'var(--color-text-primary)' }}
              />
            </PieChart>
          </ResponsiveContainer>

          <ul className="chart-card__legend">
            {data.map((entry, index) => (
              <li key={entry.name}>
                <span className="chart-card__legend-swatch" style={{ background: PALETTE[index % PALETTE.length] }} />
                {entry.name}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="chart-card__empty">{emptyMessage}</div>
      )}
    </div>
  );
});
