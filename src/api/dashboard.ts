import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Dashboard } from './types';

export const dashboardKeys = {
  all: ['dashboard'] as const,
};

export const fetchDashboard = () => apiGet<Dashboard>('/dashboard');

export const useDashboard = () =>
  useQuery({
    queryKey: dashboardKeys.all,
    queryFn: fetchDashboard,
  });
