import { useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import type { Project } from './types';

export const projectKeys = {
  all: ['projects'] as const,
};

export const fetchProjects = () => apiGet<Project[]>('/projects');

export const useProjects = () =>
  useQuery({
    queryKey: projectKeys.all,
    queryFn: fetchProjects,
  });
