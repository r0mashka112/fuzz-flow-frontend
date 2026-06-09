import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '@/api/dashboard';
import { useSessionCrashes } from '@/api/sessions';
import { SessionStatusBadge, CrashTypeBadge } from '@/components/StatusBadge/StatusBadge';
import { KpiCard } from '@/components/KpiCard/KpiCard';
import { PieChartCard, type PieDatum } from '@/components/charts/PieChartCard';
import { useLiveTimer, formatElapsed } from '@/hooks/useLiveTimer';
import { CRASH_TYPE_LABELS, formatDateTime, formatNumber, truncateHash } from '@/lib/format';
import {
  ActiveStatIcon,
  ClockIcon,
  CommitIcon,
  CorpusIcon,
  CrashStatIcon,
  ExecStatIcon,
  SessionsStatIcon,
  SpeedIcon,
} from '@/components/icons';
import './Dashboard.scss';

const buildCrashTypeData = (crashes: { crash_type: keyof typeof CRASH_TYPE_LABELS }[]): PieDatum[] => {
  const counts = new Map<string, number>();

  for (const crash of crashes) {
    counts.set(crash.crash_type, (counts.get(crash.crash_type) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([crashType, value]) => ({
    name: CRASH_TYPE_LABELS[crashType as keyof typeof CRASH_TYPE_LABELS],
    value,
  }));
};

export const Dashboard = () => {
  const { data: dashboard, isLoading, isError } = useDashboard();
  const currentSession = dashboard?.current_session ?? null;
  const isRunning = currentSession?.status === 'running';

  const now = useLiveTimer(isRunning);
  const { data: currentSessionCrashes } = useSessionCrashes(currentSession?.id ?? 0);

  const currentSessionId = currentSession?.id ?? null;
  const pieData = useMemo(
    () => (currentSessionId !== null ? buildCrashTypeData(currentSessionCrashes ?? []) : []),
    [currentSessionId, currentSessionCrashes],
  );

  if (isLoading) {
    return <div className="dashboard-state">Loading dashboard…</div>;
  }

  if (isError || !dashboard) {
    return <div className="dashboard-state dashboard-state--error">Failed to load dashboard data.</div>;
  }

  const { statistics, recent_crashes: recentCrashes } = dashboard;

  return (
    <div className="dashboard">
      <section className="dashboard__current-session">
        {currentSession ? (
          <>
            <div className="current-session__header">
              <div className="current-session__title-group">
                <SessionStatusBadge className="status-badge--3d" status={currentSession.status} />
                <h2 className="current-session__title">
                  <Link to={`/sessions/${currentSession.id}`}>Session #{currentSession.id}</Link>
                </h2>
              </div>
              <span className="current-session__commit">
                <CommitIcon />
                {truncateHash(currentSession.commit_hash)}
              </span>
            </div>

            <div className="current-session__metrics">
              <div className="current-session__metric">
                <ClockIcon />
                <div>
                  <span className="current-session__metric-label">
                    {isRunning ? 'Running for' : 'Started at'}
                  </span>
                  <span className="current-session__metric-value">
                    {isRunning ? formatElapsed(currentSession.started_at, now) : formatDateTime(currentSession.started_at)}
                  </span>
                </div>
              </div>

              <div className="current-session__metric">
                <CrashStatIcon />
                <div>
                  <span className="current-session__metric-label">Crashes</span>
                  <span className="current-session__metric-value">{formatNumber(currentSession.crashes_count)}</span>
                </div>
              </div>

              <div className="current-session__metric">
                <ExecStatIcon />
                <div>
                  <span className="current-session__metric-label">Executions</span>
                  <span className="current-session__metric-value">{formatNumber(currentSession.executions)}</span>
                </div>
              </div>

              <div className="current-session__metric">
                <CorpusIcon />
                <div>
                  <span className="current-session__metric-label">Corpus size</span>
                  <span className="current-session__metric-value">{formatNumber(currentSession.corpus_size)}</span>
                </div>
              </div>

              <div className="current-session__metric">
                <SpeedIcon />
                <div>
                  <span className="current-session__metric-label">Exec/sec</span>
                  <span className="current-session__metric-value">{currentSession.exec_per_sec.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="current-session__empty">No fuzzing session has run yet.</div>
        )}
      </section>

      <section className="dashboard__kpis">
        <KpiCard icon={<SessionsStatIcon />} label="Total sessions" value={formatNumber(statistics.total_sessions)} emphasized />
        <KpiCard icon={<ActiveStatIcon />} label="Active sessions" value={formatNumber(statistics.active_sessions)} />
        <KpiCard icon={<CrashStatIcon />} label="Total crashes" value={formatNumber(statistics.total_crashes)} />
        <KpiCard icon={<ExecStatIcon />} label="Total executions" value={formatNumber(statistics.total_executions)} />
      </section>

      <section className="dashboard__widgets">
        <div className="dashboard__recent-crashes">
          <div className="dashboard__widget-header">
            <h3>Recent crashes</h3>
            <Link to="/crashes">View all</Link>
          </div>

          {recentCrashes.length > 0 ? (
            <ul className="recent-crashes-list">
              {recentCrashes.map((crash) => (
                <li key={crash.id}>
                  <Link to={`/sessions/${crash.session_id}`} className="recent-crashes-list__item">
                    <CrashTypeBadge crashType={crash.crash_type} />
                    <span className="recent-crashes-list__path" title={crash.input_path}>
                      {crash.input_path}
                    </span>
                    <span className="recent-crashes-list__time">{formatDateTime(crash.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="dashboard-state">No crashes recorded yet.</div>
          )}
        </div>

        <PieChartCard
          title="Crash types — current session"
          data={pieData}
          emptyMessage="No active session — start fuzzing to see crash distribution."
        />
      </section>
    </div>
  );
};
