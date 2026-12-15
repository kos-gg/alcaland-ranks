import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Edit, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { HeaderIconButton } from './header-icon-button.tsx';
import { LadderAction } from './ladder-action.tsx';
import './view-detail-header.css';

interface ViewDetailHeaderProps {
  viewId: string | undefined;
  title: string;
  sync: SyncViewResult;
  isSyncBlocked?: boolean;
  /** Opens the ladder's edit dialog; null for whoever can't edit it. */
  onEdit: (() => void) | null;
  isEditBlocked: boolean;
}

export function ViewDetailHeader({
  viewId,
  title,
  sync,
  isSyncBlocked = false,
  onEdit,
  isEditBlocked,
}: Readonly<ViewDetailHeaderProps>) {
  const navigate = useNavigate();
  const game = useGame();
  const { isRunning, isDisabled, countdownLabel, statusMessage, lastSyncedAt, triggerSync } = sync;
  const nextSync = countdownLabel && `Next sync in ${countdownLabel}`;
  const syncLabel = isRunning
    ? 'Syncing...'
    : (nextSync && (statusMessage ? `${statusMessage}. ${nextSync}` : nextSync)) ||
      (statusMessage ?? 'Sync');
  const isEditWaiting = isEditBlocked || isRunning;

  return (
    <div className="view-detail-header">
      <button onClick={() => navigate(`/${game}`)} className="header-back-button" aria-label="Back">
        <ArrowLeft className="header-icon" />
      </button>
      <h1 className="header-view-title">{title}</h1>
      <div className="header-actions">
        <div className="header-actions-buttons">
          <HeaderIconButton
            label={syncLabel}
            onClick={triggerSync}
            disabled={isDisabled || isSyncBlocked}
          >
            {countdownLabel && !isRunning ? (
              <span className="header-countdown" aria-hidden={true}>
                {countdownLabel}
              </span>
            ) : (
              <RefreshCw className={`header-icon${isRunning ? ' spin' : ''}`} />
            )}
          </HeaderIconButton>
          {onEdit && (
            <HeaderIconButton
              label={isEditWaiting ? 'Edit when the sync completes' : 'Edit'}
              onClick={onEdit}
              disabled={isEditWaiting}
            >
              <Edit className="header-icon" />
            </HeaderIconButton>
          )}
          <LadderAction viewId={viewId} />
        </div>
        {lastSyncedAt && (
          <p className="header-last-synced">
            Last synced {formatDistanceToNow(new Date(lastSyncedAt), { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}
