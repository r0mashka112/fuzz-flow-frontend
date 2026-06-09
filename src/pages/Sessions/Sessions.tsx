import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCommitsLookup } from '@/api/commits';
import { useSessions } from '@/api/sessions';
import { Select } from '@/components/Select/Select';
import { SessionStatusBadge } from '@/components/StatusBadge/StatusBadge';
import { Table, TableCellStack, TableEmptyState } from '@/components/Table/Table';
import { ChevronRightIcon } from '@/components/icons';
import { formatDateTime, formatDuration, formatNumber, truncateHash } from '@/lib/format';
import type { SessionStatus } from '@/api/types';
import './Sessions.scss';

const STATUS_OPTIONS: { value: SessionStatus | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'created', label: 'Created' },
  { value: 'running', label: 'Running' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
];

export const Sessions = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const statusParam = searchParams.get('status') as SessionStatus | null;
  const commitIdParam = searchParams.get('commit_id');
  const commitId = commitIdParam ? Number(commitIdParam) : undefined;

  const { data: sessions, isLoading } = useSessions({
    status: statusParam ?? undefined,
    commitId,
  });
  const { commitsById } = useCommitsLookup();

  const query = searchParams.get('q')?.trim().toLowerCase() ?? '';

  const filteredSessions = useMemo(() => {
    if (!query || !sessions) {
      return sessions;
    }

    return sessions.filter((session) => {
      const commit = commitsById.get(session.commit_id);
      const haystack = [
        `#${session.id}`,
        commit?.hash,
        commit?.branch,
        commit?.projectName,
        session.status,
      ];

      return haystack.some((value) => value?.toLowerCase().includes(query));
    });
  }, [sessions, commitsById, query]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const activeCommit = commitId ? commitsById.get(commitId) : undefined;

  return (
    <div className="sessions-page">
      <div className="sessions-page__filters">
        <Select
          options={STATUS_OPTIONS}
          value={statusParam ?? ''}
          onChange={(value) => updateParam('status', value)}
          aria-label="Filter sessions by status"
        />

        {commitId ? (
          <button type="button" className="sessions-page__chip" onClick={() => updateParam('commit_id', '')}>
            Commit {activeCommit ? truncateHash(activeCommit.hash) : `#${commitId}`}
            <span aria-hidden>×</span>
          </button>
        ) : null}
      </div>

      <div className="sessions-page__card">
        {isLoading ? (
          <TableEmptyState message="Loading sessions…" />
        ) : filteredSessions && filteredSessions.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <th>Commit</th>
                <th>Started</th>
                <th>Finished</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Corpus</th>
                <th>Crashes</th>
                <th>Executions</th>
                <th aria-hidden />
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => {
                const commit = commitsById.get(session.commit_id);

                return (
                  <tr
                    key={session.id}
                    data-clickable="true"
                    onClick={() => navigate(`/sessions/${session.id}`)}
                  >
                    <td>
                      <TableCellStack
                        primary={commit ? truncateHash(commit.hash) : `Commit #${session.commit_id}`}
                        secondary={commit ? `${commit.projectName} · ${commit.branch ?? 'unknown branch'}` : undefined}
                      />
                    </td>
                    <td>{formatDateTime(session.started_at)}</td>
                    <td>{formatDateTime(session.finished_at)}</td>
                    <td>{formatDuration(session.started_at, session.finished_at)}</td>
                    <td>
                      <SessionStatusBadge status={session.status} />
                    </td>
                    <td>{formatNumber(session.corpus_size)}</td>
                    <td>{formatNumber(session.crashes_count)}</td>
                    <td>{formatNumber(session.executions)}</td>
                    <td className="sessions-page__chevron">
                      <ChevronRightIcon />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <TableEmptyState message={query ? "No sessions match your search." : "No sessions match the current filters."} />
        )}
      </div>
    </div>
  );
};
