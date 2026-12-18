import { useEffect } from 'react';
import { useAppSelector } from '@/app/hooks.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useInvitationToken } from '@/features/views/hooks/useInvitationToken.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { AcceptInvitationDialog } from './accept-invitation-dialog.tsx';
import { FollowLadderButton } from './follow-ladder-button.tsx';
import { JoinLadderButton } from './join-ladder-button.tsx';

interface LadderActionProps {
  viewId: string | undefined;
  /** How the game asks to join the ladder of a guild; a game without guild ladders leaves it out. */
  toGuildLadder?: (group: ViewGroup, name: string) => NewLadder;
}

/**
 * How a user gets into someone else's ladder: they join a guild's, and follow any other, or
 * accept the invitation its link carries. Nothing until it is known whose it is, and whether it
 * is a guild's.
 */
export function LadderAction({ viewId, toGuildLadder }: Readonly<LadderActionProps>) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { isOwner, isSomeoneElses } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);
  const { token, dropToken } = useInvitationToken();

  // An owner opening their own invitation: it is no use to them, and must not be passed on.
  useEffect(() => {
    if (isOwner && token) dropToken();
  }, [isOwner, token, dropToken]);

  if (!viewId || group === undefined) return null;
  // Its owners invite, leave or delete it from the header's menu: LadderMenu.
  if (isOwner) return null;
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
