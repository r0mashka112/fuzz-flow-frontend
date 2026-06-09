import type { ReactNode } from 'react';
import './KpiCard.scss';

interface KpiCardProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  emphasized?: boolean;
}

export const KpiCard = ({ icon, label, value, emphasized = false }: KpiCardProps) => (
  <div className="kpi-card" data-emphasized={emphasized}>
    <span className="kpi-card__icon">{icon}</span>
    <div className="kpi-card__copy">
      <span className="kpi-card__label">{label}</span>
      <span className="kpi-card__value">{value}</span>
    </div>
  </div>
);
