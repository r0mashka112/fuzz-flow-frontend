import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useCrashHistory, useCrashesBySession } from '@/api/crashes';
import { Select } from '@/components/Select/Select';
import { CrashTypeBadge } from '@/components/StatusBadge/StatusBadge';
import { Table, TableCellStack, TableEmptyState } from '@/components/Table/Table';
import { CrashDetailModal } from '@/components/CrashDetailModal/CrashDetailModal';
import { CRASH_TYPE_LABELS, formatDateTime, truncateHash } from '@/lib/format';
import type { Crash, CrashType } from '@/api/types';
import './Crashes.scss';

const PAGE_SIZE = 100;
const MAX_LIMIT = 500;

const CRASH_TYPE_OPTIONS: { value: CrashType | ''; label: string }[] = [
  { value: '', label: 'All crash types' },
  ...(Object.entries(CRASH_TYPE_LABELS) as [CrashType, string][]).map(([value, label]) => ({ value, label })),
];

export const Crashes = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selectedCrash, setSelectedCrash] = useState<Crash | null>(null);

  const sessionIdParam = searchParams.get('session_id');
  const sessionId = sessionIdParam ? Number(sessionIdParam) : null;
  const crashTypeParam = (searchParams.get('crash_type') as CrashType | null) ?? '';

  const sessionScoped = useCrashesBySession(sessionId);
  const history = useCrashHistory(limit);
  const { data, isLoading } = sessionId !== null ? sessionScoped : history;

  const query = searchParams.get('q')?.trim().toLowerCase() ?? '';

  const crashes = useMemo(() => {
    let list = data ?? [];

    if (crashTypeParam) {
      list = list.filter((crash) => crash.crash_type === crashTypeParam);
    }

    if (query) {
      list = list.filter((crash) => {
        const haystack = [
          `#${crash.session_id}`,
          crash.crash_hash,
          crash.input_path,
          crash.reproducer_args,
          CRASH_TYPE_LABELS[crash.crash_type],
        ];

        return haystack.some((value) => value?.toLowerCase().includes(query));
      });
    }

    return list;
  }, [data, crashTypeParam, query]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  return (
    <div className="crashes-page">
      <div className="crashes-page__filters">
        <Select
          options={CRASH_TYPE_OPTIONS}
          value={crashTypeParam}
          onChange={(value) => updateParam('crash_type', value)}
          aria-label="Filter crashes by type"
        />

        {sessionId !== null ? (
          <button type="button" className="crashes-page__chip" onClick={() => updateParam('session_id', '')}>
            Session #{sessionId}
            <span aria-hidden>×</span>
          </button>
        ) : null}
      </div>

      <div className="crashes-page__card">
        {isLoading ? (
          <TableEmptyState message="Loading crashes…" />
        ) : crashes.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Hash</th>
                <th>Created</th>
                <th>Session</th>
                <th>Input path</th>
                <th>Reproducer args</th>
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
                  <td>
                    <Link to={`/sessions/${crash.session_id}`} onClick={(event) => event.stopPropagation()}>
                      #{crash.session_id}
                    </Link>
                  </td>
                  <td className="crashes-page__mono">{crash.input_path}</td>
                  <td className="crashes-page__mono">{crash.reproducer_args ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <TableEmptyState message={query ? 'No crashes match your search.' : 'No crashes match the current filters.'} />
        )}
      </div>

      {sessionId === null && (data?.length ?? 0) >= limit && limit < MAX_LIMIT ? (
        <button
          type="button"
          className="crashes-page__load-more"
          onClick={() => setLimit((current) => Math.min(current + PAGE_SIZE, MAX_LIMIT))}
        >
          Load more
        </button>
      ) : null}

      <CrashDetailModal crash={selectedCrash} onClose={() => setSelectedCrash(null)} />
    </div>
  );
};
