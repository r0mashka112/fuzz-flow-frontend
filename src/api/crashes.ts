import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Crash } from './types';

export const crashKeys = {
  all: ['crashes'] as const,
  history: (limit: number) => ['crashes', 'history', limit] as const,
  bySession: (sessionId: number) => ['crashes', 'session', sessionId] as const,
};

export const fetchCrashHistory = (limit: number) =>
  apiGet<Crash[]>('/crashes/history', { query: { limit } });

export const fetchCrashesBySession = (sessionId: number) =>
  apiGet<Crash[]>(`/sessions/${sessionId}/crashes`);

export const useCrashHistory = (limit: number) =>
  useQuery({
    queryKey: crashKeys.history(limit),
    queryFn: () => fetchCrashHistory(limit),
  });

export const useCrashesBySession = (sessionId: number | null) =>
  useQuery({
    queryKey: crashKeys.bySession(sessionId ?? 0),
    queryFn: () => fetchCrashesBySession(sessionId as number),
    enabled: sessionId !== null,
  });
