import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Worker } from './types';

export const workerKeys = {
  bySession: (sessionId: number) => ['workers', 'session', sessionId] as const,
};

export const fetchWorkersBySession = (sessionId: number) =>
  apiGet<Worker[]>(`/workers/session/${sessionId}`);

export const useWorkersBySession = (sessionId: number) =>
  useQuery({
    queryKey: workerKeys.bySession(sessionId),
    queryFn: () => fetchWorkersBySession(sessionId),
  });
