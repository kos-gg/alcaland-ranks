import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { FollowLadderButton } from './follow-ladder-button.tsx';
import { InviteLadderButton } from './invite-ladder-button.tsx';
import { JoinLadderButton } from './join-ladder-button.tsx';
import { LeaveLadderButton } from './leave-ladder-button.tsx';

interface LadderActionProps {
  viewId: string | undefined;
}

/**
 * How a user gets in or out of a ladder: they join or leave a guild's, invite others to one of
 * their own, and follow any other. Nothing until it is known whose it is, and whether it is a
 * guild's: an unpublished ladder sends no data, so it never offers to invite to it.
 */
export function LadderAction({ viewId }: Readonly<LadderActionProps>) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { isOwner, isSomeoneElses } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);

  if (!viewId || group === undefined) return null;
  if (isOwner) {
    return group ? (
      <LeaveLadderButton viewId={viewId} viewName={viewName} />
    ) : (
      <InviteLadderButton viewId={viewId} viewName={viewName} />
    );
  }
  if (isAuthenticated && !isSomeoneElses) return null;

  return group ? (
    <JoinLadderButton viewId={viewId} viewName={viewName} group={group} />
  ) : (
    <FollowLadderButton viewId={viewId} />
  );
}
