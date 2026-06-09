import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSession, useSessionCrashes } from '@/api/sessions';
import { useWorkersBySession } from '@/api/workers';
import { useCommitsLookup } from '@/api/commits';
import { SessionStatusBadge, CrashTypeBadge } from '@/components/StatusBadge/StatusBadge';
import { Table, TableCellStack, TableEmptyState } from '@/components/Table/Table';
import { PieChartCard, type PieDatum } from '@/components/charts/PieChartCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { CrashDetailModal } from '@/components/CrashDetailModal/CrashDetailModal';
import { CommitIcon } from '@/components/icons';
import { CRASH_TYPE_LABELS, formatDateTime, formatDuration, formatNumber, truncateHash } from '@/lib/format';
import type { Crash } from '@/api/types';
import './SessionDetails.scss';

const buildCrashTypeData = (crashes: Crash[]): PieDatum[] => {
  const counts = new Map<string, number>();

  for (const crash of crashes) {
    counts.set(crash.crash_type, (counts.get(crash.crash_type) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([crashType, value]) => ({
    name: CRASH_TYPE_LABELS[crashType as keyof typeof CRASH_TYPE_LABELS],
    value,
  }));
};

export const SessionDetails = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const id = Number(sessionId);

  const { data: session, isLoading } = useSession(id);
  const { data: workers } = useWorkersBySession(id);
  const { data: crashes } = useSessionCrashes(id);
  const { commitsById } = useCommitsLookup();

  const [selectedCrash, setSelectedCrash] = useState<Crash | null>(null);

  const pieData = useMemo(() => buildCrashTypeData(crashes ?? []), [crashes]);
  const workerBarData = useMemo(
    () => (workers ?? []).map((worker) => ({ name: worker.name, value: worker.executions })),
    [workers],
  );

  if (isLoading || !session) {
    return <div className="session-details-state">Loading session…</div>;
  }

  const commit = commitsById.get(session.commit_id);

  return (
    <div className="session-details">
      <section className="session-details__summary">
        <div className="session-details__summary-header">
          <SessionStatusBadge className="status-badge--3d" status={session.status} />
          <h2>Session #{session.id}</h2>
          {commit ? (
            <span className="session-details__commit">
              <CommitIcon />
              {truncateHash(commit.hash)}
              <span className="session-details__commit-meta">
                {commit.projectName} · {commit.branch ?? 'unknown branch'}
              </span>
            </span>
          ) : null}
        </div>

        <div className="session-details__metrics">
          <div>
            <span>Started</span>
            <strong>{formatDateTime(session.started_at)}</strong>
          </div>
          <div>
            <span>Finished</span>
            <strong>{formatDateTime(session.finished_at)}</strong>
          </div>
          <div>
            <span>Duration</span>
            <strong>{formatDuration(session.started_at, session.finished_at)}</strong>
          </div>
          <div>
            <span>Corpus size</span>
            <strong>{formatNumber(session.corpus_size)}</strong>
          </div>
          <div>
            <span>Crashes</span>
            <strong>{formatNumber(session.crashes_count)}</strong>
          </div>
          <div>
            <span>Executions</span>
            <strong>{formatNumber(session.executions)}</strong>
          </div>
          <div>
            <span>Exec/sec</span>
            <strong>{session.exec_per_sec.toFixed(1)}</strong>
          </div>
        </div>
      </section>

      <section className="session-details__charts">
        <PieChartCard title="Crash type breakdown" data={pieData} />
        <BarChartCard title="Worker executions" data={workerBarData} valueLabel="Executions" />
      </section>

      <section className="session-details__panel">
        <h3>Workers</h3>
        {workers && workers.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Executions</th>
                <th>Exec/sec</th>
                <th>Corpus size</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((worker) => (
                <tr key={worker.id}>
                  <td>{worker.name}</td>
                  <td className="session-details__worker-status">{worker.status}</td>
                  <td>{formatNumber(worker.executions)}</td>
                  <td>{worker.exec_per_sec.toFixed(1)}</td>
                  <td>{formatNumber(worker.corpus_size)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <TableEmptyState message="No workers reported for this session." />
        )}
      </section>

      <section className="session-details__panel">
        <h3>Crashes in this session</h3>
        {crashes && crashes.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Hash</th>
                <th>Created</th>
                <th>Input path</th>
                <th aria-hidden />
              </tr>
            </thead>
            <tbody>
              {crashes.map((crash) => (
                <tr key={crash.id} data-clickable="true" onClick={() => setSelectedCrash(crash)}>
                  <td>
                    <CrashTypeBadge crashType={crash.crash_type} />
                  </td>
                  <td>
                    <TableCellStack primary={crash.crash_hash ? truncateHash(crash.crash_hash, 12) : '—'} />
                  </td>
                  <td>{formatDateTime(crash.created_at)}</td>
                  <td className="session-details__path">{crash.input_path}</td>
                  <td>
                    <Link to={`/crashes?session_id=${crash.session_id}`} onClick={(event) => event.stopPropagation()}>
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <TableEmptyState message="No crashes recorded for this session." />
        )}
      </section>

      <CrashDetailModal crash={selectedCrash} onClose={() => setSelectedCrash(null)} />
    </div>
  );
};
