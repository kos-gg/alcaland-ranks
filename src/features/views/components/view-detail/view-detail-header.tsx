import { ReactNode } from 'react';
import { ChevronLeft, Edit, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.ts';
import { selectUsername } from '@/app/authSlice.ts';
import { useGame } from '@/shared/game/game.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { useCanonicalViewPath } from '@/features/views/hooks/useCanonicalViewPath.ts';
import { HeaderButton } from './header-button.tsx';
import { HeaderSync } from './header-sync.tsx';
import { LadderAction } from './ladder-action.tsx';
import { LadderMenu } from './ladder-menu.tsx';
import './view-detail-header.css';

interface ViewDetailHeaderProps {
  viewId: string | undefined;
  title: string;
  /** What the game marks the ladder with beside its name, such as WoW Classic's mode. */
  titleBadge?: ReactNode;
  /** What the game says about the ladder under its name: its season, how many it follows. */
  meta?: ReactNode;
  /** Sync, in the header; a game that shows it with its ladder leaves it out. */
  sync?: SyncViewResult;
  isSyncBlocked?: boolean;
  /** Opens the ladder's edit dialog; null for whoever can't edit it. */
  onEdit: (() => void) | null;
  /** What Edit edits, read out and shown when pointed at: the button itself says Edit. */
  editText?: string;
  isEditBlocked: boolean;
  /** How the game asks to join the ladder of a guild; a game without guild ladders leaves it out. */
  toGuildLadder?: (group: ViewGroup, name: string) => NewLadder;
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
  titleBadge,
  meta,
  sync,
  isSyncBlocked = false,
  onEdit,
  editText = 'Edit',
  isEditBlocked,
  toGuildLadder,
}: Readonly<ViewDetailHeaderProps>) {
  const game = useGame();
  const username = useAppSelector(selectUsername);
  // Only an owner is told who owns it.
  const { view, isOwner } = useView(viewId);
  useCanonicalViewPath(viewId, title);
  const isEditWaiting = isEditBlocked || !!sync?.isRunning;

  return (
    <header className="view-detail-header">
      <Link to={`/${game}`} className="header-back">
        <ChevronLeft className="header-back-icon" aria-hidden={true} />
        Back
      </Link>

      <div className="header-main">
        <div className="header-titles">
          <div className="header-title-row">
            <h1 className="header-view-title">{title}</h1>
            {titleBadge}
          </div>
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
            {/* The ladder syncs on its own every couple of hours: asking for it is its owners'. */}
            {sync && isOwner && <HeaderSync sync={sync} isBlocked={isSyncBlocked} />}
            <LadderAction viewId={viewId} toGuildLadder={toGuildLadder} />
            {onEdit && (
              <HeaderButton
                label={isEditWaiting ? 'Edit when the sync completes' : editText}
                text="Edit"
                onClick={onEdit}
                disabled={isEditWaiting}
              >
                <Edit className="header-icon" />
              </HeaderButton>
            )}
            <LadderMenu viewId={viewId} />
          </div>
        </div>
      </div>
    </header>
  );
}
