import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CrashTypeBadge } from '@/components/StatusBadge/StatusBadge';
import { CloseIcon } from '@/components/icons';
import { formatDateTime, truncateHash } from '@/lib/format';
import type { Crash } from '@/api/types';
import './CrashDetailModal.scss';

interface CrashDetailModalProps {
  crash: Crash | null;
  onClose: () => void;
}

export const CrashDetailModal = ({ crash, onClose }: CrashDetailModalProps) => {
  useEffect(() => {
    if (!crash) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [crash, onClose]);

  if (!crash) {
    return null;
  }

  return (
    <div className="crash-modal__overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="crash-modal" onClick={(event) => event.stopPropagation()}>
        <header className="crash-modal__header">
          <div className="crash-modal__title-group">
            <CrashTypeBadge className="status-badge--3d" crashType={crash.crash_type} />
            <h2>Crash #{crash.id}</h2>
          </div>
          <button type="button" className="crash-modal__close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </header>

        <dl className="crash-modal__meta">
          <div>
            <dt>Created</dt>
            <dd>{formatDateTime(crash.created_at)}</dd>
          </div>
          <div>
            <dt>Session</dt>
            <dd>
              <Link to={`/sessions/${crash.session_id}`} onClick={onClose}>
                Session #{crash.session_id}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Crash hash</dt>
            <dd className="crash-modal__mono">{crash.crash_hash ? truncateHash(crash.crash_hash, 16) : '—'}</dd>
          </div>
          <div className="crash-modal__meta-wide">
            <dt>Input path</dt>
            <dd className="crash-modal__mono">{crash.input_path}</dd>
          </div>
          {crash.reproducer_args ? (
            <div className="crash-modal__meta-wide">
              <dt>Reproducer arguments</dt>
              <dd className="crash-modal__mono">{crash.reproducer_args}</dd>
            </div>
          ) : null}
        </dl>

        <div className="crash-modal__output">
          <h3>Sanitizer output</h3>
          {crash.sanitizer_output ? (
            <pre>{crash.sanitizer_output}</pre>
          ) : (
            <p className="crash-modal__empty">No sanitizer output recorded for this crash.</p>
          )}
        </div>
      </div>
    </div>
  );
};
