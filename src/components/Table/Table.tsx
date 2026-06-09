import type { ReactNode } from 'react';
import './Table.scss';

interface TableProps {
  children: ReactNode;
}

export const Table = ({ children }: TableProps) => (
  <div className="data-table-wrap">
    <table className="data-table">{children}</table>
  </div>
);

export const TableEmptyState = ({ message }: { message: string }) => (
  <div className="data-table-empty">{message}</div>
);

interface TableCellStackProps {
  primary: ReactNode;
  secondary?: ReactNode;
}

export const TableCellStack = ({ primary, secondary }: TableCellStackProps) => (
  <span className="table-cell-stack">
    <span className="table-cell-stack__primary">{primary}</span>
    {secondary ? <span className="table-cell-stack__secondary">{secondary}</span> : null}
  </span>
);
