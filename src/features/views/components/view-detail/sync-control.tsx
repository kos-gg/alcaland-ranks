import { formatDistanceToNow } from 'date-fns';
import { Clock, RefreshCw } from 'lucide-react';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import './sync-control.css';

interface SyncControlProps {
  sync: SyncViewResult;
  isBlocked?: boolean;
}

/**
 * When the ladder was last brought up to date, and a way to do it now. Secondary: the backend
 * updates every ladder on its own every couple of hours.
 */
export function SyncControl({ sync, isBlocked = false }: Readonly<SyncControlProps>) {
  const { isRunning, isDisabled, countdownLabel, statusMessage, lastSyncedAt, triggerSync } = sync;
  const label = isRunning
    ? 'Syncing...'
    : countdownLabel
      ? `Next sync in ${countdownLabel}`
      : 'Sync now';

  return (
    <div className="sync-control">
      <span className="sync-control-status" role="status">
        <Clock className="sync-control-icon" aria-hidden={true} />
        {statusMessage ??
          (lastSyncedAt
            ? `Synced ${formatDistanceToNow(new Date(lastSyncedAt), { addSuffix: true })}`
            : 'Updates every couple of hours')}
      </span>
      <button
        type="button"
        className="sync-control-button"
        onClick={triggerSync}
        disabled={isDisabled || isBlocked}
        aria-describedby="sync-control-tip"
      >
        <RefreshCw className={`sync-control-icon${isRunning ? ' spin' : ''}`} aria-hidden={true} />
        {label}
      </button>
      <span id="sync-control-tip" role="tooltip" className="sync-control-tip">
        Scores update on their own every couple of hours. Sync now if you can't wait.
      </span>
    </div>
  );
}
