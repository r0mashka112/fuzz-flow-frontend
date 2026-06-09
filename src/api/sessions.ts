import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Crash, Session, SessionStatus } from './types';

export interface SessionFilters {
  status?: SessionStatus;
  commitId?: number;
}

export const sessionKeys = {
  all: ['sessions'] as const,
  list: (filters: SessionFilters) => ['sessions', 'list', filters] as const,
  detail: (sessionId: number) => ['sessions', 'detail', sessionId] as const,
  crashes: (sessionId: number) => ['sessions', sessionId, 'crashes'] as const,
};

export const fetchSessions = (filters: SessionFilters) =>
  apiGet<Session[]>('/sessions', {
    query: { status: filters.status, commit_id: filters.commitId },
  });

export const fetchSession = (sessionId: number) => apiGet<Session>(`/sessions/${sessionId}`);

export const fetchSessionCrashes = (sessionId: number) =>
  apiGet<Crash[]>(`/sessions/${sessionId}/crashes`);

export const useSessions = (filters: SessionFilters) =>
  useQuery({
    queryKey: sessionKeys.list(filters),
    queryFn: () => fetchSessions(filters),
  });

export const useSession = (sessionId: number) =>
  useQuery({
    queryKey: sessionKeys.detail(sessionId),
    queryFn: () => fetchSession(sessionId),
  });

export const useSessionCrashes = (sessionId: number) =>
  useQuery({
    queryKey: sessionKeys.crashes(sessionId),
    queryFn: () => fetchSessionCrashes(sessionId),
  });
