import { useEffect } from 'react';
import { useAppSelector } from '@/app/hooks.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useInvitationToken } from '@/features/views/hooks/useInvitationToken.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { isShared } from '@/features/views/model/view.ts';
import { AcceptInvitationDialog } from './accept-invitation-dialog.tsx';
import { DeleteLadderButton } from './delete-ladder-button.tsx';
import { FollowLadderButton } from './follow-ladder-button.tsx';
import { InviteLadderButton } from './invite-ladder-button.tsx';
import { JoinLadderButton } from './join-ladder-button.tsx';
import { LeaveLadderButton } from './leave-ladder-button.tsx';

interface LadderActionProps {
  viewId: string | undefined;
  /** How the game asks to join the ladder of a guild; a game without guild ladders leaves it out. */
  toGuildLadder?: (group: ViewGroup, name: string) => NewLadder;
}

/**
 * How a user gets in or out of a ladder: they join or leave a guild's, invite others to one of
 * their own and leave or delete it, and follow any other, or accept the invitation its link carries. Nothing until it is
 * known whose it is, and whether it is a guild's: an unpublished ladder sends no data, so it
 * never offers to invite to it.
 */
export function LadderAction({ viewId, toGuildLadder }: Readonly<LadderActionProps>) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { view, isOwner, isSomeoneElses } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);
  const { token, dropToken } = useInvitationToken();

  // An owner opening their own invitation: it is no use to them, and must not be passed on.
  useEffect(() => {
    if (isOwner && token) dropToken();
  }, [isOwner, token, dropToken]);

  if (!viewId || group === undefined) return null;
  if (isOwner) {
    if (group) return <LeaveLadderButton viewId={viewId} viewName={viewName} />;
    return (
      <>
        <InviteLadderButton viewId={viewId} viewName={viewName} />
        {/* As the list does: one others own too is left, one only theirs is deleted. */}
        {view && isShared(view) ? (
          <LeaveLadderButton viewId={viewId} viewName={viewName} />
        ) : (
          <DeleteLadderButton viewId={viewId} viewName={viewName} />
        )}
      </>
    );
  }
  if (isAuthenticated && !isSomeoneElses) return null;
  // A guild's ladder is joined without an invitation.
  if (group) {
    return toGuildLadder ? (
      <JoinLadderButton viewId={viewId} ladder={toGuildLadder(group, viewName)} />
    ) : null;
  }

  return (
    <>
      <FollowLadderButton viewId={viewId} />
      {token && (
        <AcceptInvitationDialog
          viewId={viewId}
          viewName={viewName}
          token={token}
          dropToken={dropToken}
        />
      )}
    </>
  );
}
