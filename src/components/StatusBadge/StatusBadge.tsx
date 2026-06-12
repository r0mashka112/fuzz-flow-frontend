import { CRASH_TYPE_LABELS, SESSION_STATUS_LABELS } from '@/lib/format';
import type { CrashType, SessionStatus } from '@/api/types';
import './StatusBadge.scss';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const SESSION_STATUS_TONE: Record<SessionStatus, Tone> = {
  created: 'neutral',
  running: 'info',
  completed: 'success',
  failed: 'error',
};

const CRASH_TYPE_TONE: Record<CrashType, Tone> = {
  segfault: 'error',
  bus_error: 'error',
  abort: 'warning',
  timeout: 'warning',
  heap_overflow: 'error',
  stack_overflow: 'error',
  use_after_free: 'error',
  integer_overflow: 'warning',
  null_deref: 'error',
  unknown: 'neutral',
};

interface StatusBadgeProps {
  className: string;
  tone: Tone;
  label: string;
}

export const StatusBadge = ({ tone, label, className }: StatusBadgeProps) => (
  <span className={`status-badge ${className}`.trimEnd()} data-tone={tone}>
    <span className="status-badge__dot" />
    {label}
  </span>
);

export const SessionStatusBadge = ({ status, className = '' }: { status: SessionStatus, className?: string }) => (
  <StatusBadge className={className} tone={SESSION_STATUS_TONE[status]} label={SESSION_STATUS_LABELS[status]} />
);

export const CrashTypeBadge = ({ crashType, className= '' }: { crashType: CrashType, className?: string }) => (
  <StatusBadge className={className} tone={CRASH_TYPE_TONE[crashType]} label={CRASH_TYPE_LABELS[crashType]} />
);
