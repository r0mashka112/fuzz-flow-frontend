import type { CrashType, SessionStatus } from '@/api/types';

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const numberFormatter = new Intl.NumberFormat('en-US');

export const formatDateTime = (value: string | null): string => {
  if (!value) {
    return '—';
  }

  return dateTimeFormatter.format(new Date(value));
};

export const formatNumber = (value: number): string => numberFormatter.format(value);

export const formatDuration = (start: string | null, end: string | null): string => {
  if (!start || !end) {
    return '—';
  }

  const totalSeconds = Math.max(0, Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
};

export const truncateHash = (hash: string, length = 7): string => hash.slice(0, length);

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  created: 'Created',
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
};

export const CRASH_TYPE_LABELS: Record<CrashType, string> = {
  segfault: 'Segfault',
  bus_error: 'Bus error',
  abort: 'Abort',
  timeout: 'Timeout',
  heap_overflow: 'Heap overflow',
  stack_overflow: 'Stack overflow',
  use_after_free: 'Use after free',
  integer_overflow: 'Integer overflow',
  null_deref: 'Null deref',
  unknown: 'Unknown',
};
