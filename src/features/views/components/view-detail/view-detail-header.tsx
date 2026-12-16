import { ReactNode } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ChevronLeft, Clock, Edit, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated, selectUsername } from '@/app/authSlice.ts';
import { useGame } from '@/shared/game/game.ts';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { HeaderIconButton } from './header-icon-button.tsx';
import { HeaderSync } from './header-sync.tsx';
import { LadderAction } from './ladder-action.tsx';
import './view-detail-header.css';

interface ViewDetailHeaderProps {
  viewId: string | undefined;
  title: string;
  /** What the game says about the ladder under its name: its season, how many it follows. */
  meta?: ReactNode;
  /** Sync, in the header; a game that shows it with its ladder leaves it out. */
  sync?: SyncViewResult;
  isSyncBlocked?: boolean;
  /** Opens the ladder's edit dialog; null for whoever can't edit it. */
  onEdit: (() => void) | null;
  /** What Edit says it edits. */
  editText?: string;
  isEditBlocked: boolean;
}

/** "you", then the others: "you and Daxan", "you, Daxan and Mirel". */
const ownersText = (owners: string[], username: string | null) => {
  const names = [...owners]
    .sort((a, b) => Number(b === username) - Number(a === username))
    .map((o) => (o === username ? 'you' : o));
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
    : names[0];
};

export function ViewDetailHeader({
  viewId,
  title,
  meta,
  sync,
  isSyncBlocked = false,
  onEdit,
  editText = 'Edit',
  isEditBlocked,
}: Readonly<ViewDetailHeaderProps>) {
  const game = useGame();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const username = useAppSelector(selectUsername);
  // Only an owner is told who owns it.
  const { view } = useView(viewId);
  const isEditWaiting = isEditBlocked || !!sync?.isRunning;

  return (
    <header className="view-detail-header">
      <Link to={`/${game}`} className="header-back">
        <ChevronLeft className="header-back-icon" aria-hidden={true} />
        {isAuthenticated ? 'My ladders' : 'Ladders'}
      </Link>

      <div className="header-main">
        <div className="header-titles">
          <h1 className="header-view-title">{title}</h1>
          <div className="header-meta">
            {meta}
            {view && view.owners.length > 0 && (
              <span className="header-meta-item">
                <UserRound className="header-meta-icon" aria-hidden={true} />
                Owned by {ownersText(view.owners, username)}
              </span>
            )}
          </div>
        </div>

        <div className="header-actions">
          <div className="header-actions-buttons">
            {sync && <HeaderSync sync={sync} isBlocked={isSyncBlocked} />}
            <LadderAction viewId={viewId} />
            {onEdit && (
              <HeaderIconButton
                label={isEditWaiting ? 'Edit when the sync completes' : editText}
                text={editText}
                onClick={onEdit}
                disabled={isEditWaiting}
              >
                <Edit className="header-icon" />
              </HeaderIconButton>
            )}
          </div>
          {/* Sync is ad hoc: the ladder brings itself up to date anyway. */}
          {sync && (
            <p className="header-last-synced">
              <Clock className="header-last-synced-icon" aria-hidden={true} />
              Syncs every day automatically
              {sync.lastSyncedAt &&
                `. Last synced ${formatDistanceToNow(new Date(sync.lastSyncedAt), { addSuffix: true })}`}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
