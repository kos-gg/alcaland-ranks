import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { Link2, Loader2, LogOut, MoreHorizontal, Trash2, UserPlus } from 'lucide-react';
import { useGame } from '@/shared/game/game.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { DeleteLadderDialog } from '@/features/views/components/shared/delete-ladder-dialog.tsx';
import { LeaveLadderDialog } from '@/features/views/components/shared/leave-ladder-dialog.tsx';
import { useInviteToLadder } from '@/features/views/hooks/useInviteToLadder.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useLeaveLadder } from '@/features/views/hooks/useLeaveLadder.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { isShared } from '@/features/views/model/view.ts';
import { viewPath } from '@/features/views/model/view-path.ts';
import { HeaderButton } from './header-button.tsx';
import { InviteLadderDialog } from './invite-ladder-dialog.tsx';
import './ladder-menu.css';

/**
 * The ladder's rarer actions, last in its header: anyone copies its link, with a button of its
 * own when that is all there is, else in a "⋯" menu; an owner invites
 * others to own it (not a guild's, which anyone joins), and leaves it, or deletes it when it is
 * only theirs, as the list does. Leaving or deleting asks first.
 */
export function LadderMenu({ viewId }: Readonly<{ viewId: string | undefined }>) {
  const game = useGame();
  const { showInfo, showError } = useToast();
  const { view, isOwner } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);
  const { leave, isLeaving, isConfirming, confirm, cancel } = useLeaveLadder(
    viewId ?? '',
    viewName,
  );

  const { invite, isInviting, url, close } = useInviteToLadder(viewId ?? '');

  if (!viewId) return null;
  const isBusy = isLeaving || isInviting;
  // Until it is known whether it is a guild's, an owner is offered neither: an unpublished
  // ladder sends no data, so it is never offered an invitation.
  const canLeave = isOwner && !!view && group !== undefined;
  const canInvite = canLeave && group === null;
  const onlyLeaves = !!group || (!!view && isShared(view));

  // Copy link alone needs no menu: it is a button of its own.
  const hasMore = canInvite || canLeave;

  const copyLink = () =>
    navigator.clipboard
      .writeText(`${window.location.origin}${viewPath(game, viewId, viewName)}`)
      .then(() => showInfo('Link copied'))
      .catch(() => showError("Couldn't copy the link"));

  if (!hasMore) {
    return (
      <HeaderButton label="Copy link" onClick={copyLink}>
        <Link2 className="header-icon" />
      </HeaderButton>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="header-button ladder-menu-trigger"
            aria-label="More actions"
            disabled={isBusy}
            aria-busy={isBusy}
          >
            {isBusy ? (
              <Loader2 className="header-icon spin" />
            ) : (
              <MoreHorizontal className="header-icon" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent
            className="ladder-menu"
            align="end"
            sideOffset={6}
            collisionPadding={12}
          >
            <DropdownMenuItem className="ladder-menu-item" onSelect={copyLink}>
              <Link2 className="ladder-menu-icon" aria-hidden={true} />
              Copy link
            </DropdownMenuItem>
            {canInvite && (
              <DropdownMenuItem className="ladder-menu-item" onSelect={invite}>
                <UserPlus className="ladder-menu-icon" aria-hidden={true} />
                Invite an owner…
              </DropdownMenuItem>
            )}
            {canLeave && (
              <>
                <DropdownMenuSeparator className="ladder-menu-separator" />
                <DropdownMenuItem
                  className="ladder-menu-item ladder-menu-item--danger"
                  onSelect={leave}
                >
                  {onlyLeaves ? (
                    <LogOut className="ladder-menu-icon" aria-hidden={true} />
                  ) : (
                    <Trash2 className="ladder-menu-icon" aria-hidden={true} />
                  )}
                  {onlyLeaves ? 'Leave' : 'Delete'}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
      {url && <InviteLadderDialog name={viewName} url={url} onClose={close} />}
      {isConfirming &&
        (onlyLeaves ? (
          <LeaveLadderDialog name={viewName} onConfirm={confirm} onClose={cancel} />
        ) : (
          <DeleteLadderDialog name={viewName} onConfirm={confirm} onClose={cancel} />
        ))}
    </>
  );
}
