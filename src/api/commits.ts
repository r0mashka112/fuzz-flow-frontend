import { useQueries, useQuery } from '@tanstack/react-query';
import { apiGet } from './client';
import { fetchProjects, projectKeys } from './projects';
import type { Commit } from './types';

export const commitKeys = {
  all: ['commits'] as const,
  byProject: (projectId: number) => ['commits', 'project', projectId] as const,
};

export const fetchCommitsByProject = (projectId: number) =>
  apiGet<Commit[]>(`/commits/project/${projectId}`);

export const useCommitsByProject = (projectId: number | null) =>
  useQuery({
    queryKey: commitKeys.byProject(projectId ?? 0),
    queryFn: () => fetchCommitsByProject(projectId as number),
    enabled: projectId !== null,
  });

export interface CommitWithProject extends Commit {
  projectName: string;
}

export const useCommitsLookup = () => {
  const projectsQuery = useQuery({ queryKey: projectKeys.all, queryFn: fetchProjects });
  const projects = projectsQuery.data ?? [];

  const commitQueries = useQueries({
    queries: projects.map((project) => ({
      queryKey: commitKeys.byProject(project.id),
      queryFn: () => fetchCommitsByProject(project.id),
      enabled: projects.length > 0,
    })),
  });

  const commitsById = new Map<number, CommitWithProject>();

  projects.forEach((project, index) => {
    const commits = commitQueries[index]?.data ?? [];
    for (const commit of commits) {
      commitsById.set(commit.id, { ...commit, projectName: project.name });
    }
  });

  return {
    commitsById,
    isLoading: projectsQuery.isLoading || commitQueries.some((query) => query.isLoading),
  };
};
