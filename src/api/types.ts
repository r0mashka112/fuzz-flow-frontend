export type SessionStatus = 'created' | 'running' | 'completed' | 'failed';

export type CrashType =
  | 'segfault'
  | 'bus_error'
  | 'abort'
  | 'timeout'
  | 'heap_overflow'
  | 'stack_overflow'
  | 'use_after_free'
  | 'integer_overflow'
  | 'null_deref'
  | 'unknown';

export interface Project {
  id: number;
  name: string;
  repo_url: string;
  created_at: string;
}

export interface Commit {
  id: number;
  project_id: number;
  hash: string;
  branch: string | null;
  author: string | null;
  message: string | null;
  created_at: string;
}

export interface Session {
  id: number;
  commit_id: number;
  status: SessionStatus;
  started_at: string | null;
  finished_at: string | null;
  corpus_size: number;
  executions: number;
  exec_per_sec: number;
  crashes_count: number;
  created_at: string;
  updated_at: string;
}

export interface Crash {
  id: number;
  session_id: number;
  crash_type: CrashType;
  crash_hash: string | null;
  input_path: string;
  reproducer_args: string | null;
  sanitizer_output: string | null;
  created_at: string;
}

export interface Worker {
  id: number;
  session_id: number;
  name: string;
  status: string;
  executions: number;
  exec_per_sec: number;
  corpus_size: number;
  created_at: string;
}

export interface CurrentSession {
  id: number;
  status: SessionStatus;
  started_at: string | null;
  finished_at: string | null;
  corpus_size: number;
  executions: number;
  exec_per_sec: number;
  crashes_count: number;
  created_at: string;
  updated_at: string;
  commit_hash: string;
}

export interface DashboardStatistics {
  total_sessions: number;
  active_sessions: number;
  total_crashes: number;
  total_executions: number;
}

export interface Dashboard {
  current_session: CurrentSession | null;
  statistics: DashboardStatistics;
  recent_crashes: Crash[];
}

export interface WebSocketMessage<T = unknown> {
  type: string;
  data: T;
}

export interface SessionCreatedEvent {
  session_id: number;
  commit_id: number;
  status: SessionStatus;
  created_at: string;
}

export interface SessionUpdatedEvent {
  session_id: number;
  status: SessionStatus;
  corpus_size: number;
  crashes_count: number;
  executions: number;
  exec_per_sec: number;
}

export interface SessionCompletedEvent {
  session_id: number;
  finished_at: string | null;
  executions: number;
  crashes_count: number;
}

export interface SessionFailedEvent {
  session_id: number;
  finished_at: string | null;
}

export interface DashboardUpdatedEvent {
  session_id: number;
}

export type CrashCreatedEvent = Crash;
