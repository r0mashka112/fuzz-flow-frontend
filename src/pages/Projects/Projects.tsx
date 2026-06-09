import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProjects } from '@/api/projects';
import { useCommitsByProject } from '@/api/commits';
import { TableEmptyState } from '@/components/Table/Table';
import { ChevronRightIcon, FolderIcon } from '@/components/icons';
import { formatDateTime, truncateHash } from '@/lib/format';
import './Projects.scss';

const ProjectCommits = ({ projectId }: { projectId: number }) => {
  const { data: commits, isLoading } = useCommitsByProject(projectId);

  if (isLoading) {
    return <div className="project-commits__state">Loading commits…</div>;
  }

  if (!commits || commits.length === 0) {
    return <div className="project-commits__state">No commits recorded for this project yet.</div>;
  }

  return (
    <ul className="project-commits">
      {commits.map((commit) => (
        <li key={commit.id}>
          <Link to={`/sessions?commit_id=${commit.id}`} className="project-commits__item">
            <span className="project-commits__hash">{truncateHash(commit.hash)}</span>
            <span className="project-commits__branch">{commit.branch ?? 'unknown branch'}</span>
            <span className="project-commits__message" title={commit.message ?? undefined}>
              {commit.message ?? '—'}
            </span>
            <span className="project-commits__date">{formatDateTime(commit.created_at)}</span>
            <ChevronRightIcon />
          </Link>
        </li>
      ))}
    </ul>
  );
};

export const Projects = () => {
  const { data: projects, isLoading } = useProjects();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [searchParams] = useSearchParams();

  const query = searchParams.get('q')?.trim().toLowerCase() ?? '';

  const filteredProjects = useMemo(() => {
    if (!query || !projects) {
      return projects;
    }

    return projects.filter((project) => {
      const haystack = [project.name, project.repo_url];
      return haystack.some((value) => value?.toLowerCase().includes(query));
    });
  }, [projects, query]);

  if (isLoading) {
    return <TableEmptyState message="Loading projects…" />;
  }

  if (!projects || projects.length === 0) {
    return <TableEmptyState message="No projects registered yet." />;
  }

  if (!filteredProjects || filteredProjects.length === 0) {
    return <TableEmptyState message="No projects match your search." />;
  }

  return (
    <div className="projects-page">
      {filteredProjects.map((project) => {
        const isExpanded = expandedId === project.id;

        return (
          <div className="project-card" key={project.id} data-expanded={isExpanded}>
            <button
              type="button"
              className="project-card__header"
              onClick={() => setExpandedId(isExpanded ? null : project.id)}
              aria-expanded={isExpanded}
            >
              <span className="project-card__icon">
                <FolderIcon />
              </span>
              <span className="project-card__copy">
                <span className="project-card__name">{project.name}</span>
                <span className="project-card__repo">{project.repo_url}</span>
              </span>
              <span className="project-card__chevron">
                <ChevronRightIcon />
              </span>
            </button>

            {isExpanded ? (
              <div className="project-card__body">
                <ProjectCommits projectId={project.id} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
