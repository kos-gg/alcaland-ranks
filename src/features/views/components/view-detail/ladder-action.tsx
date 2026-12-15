import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { FollowLadderButton } from './follow-ladder-button.tsx';
import { JoinLadderButton } from './join-ladder-button.tsx';
import { LeaveLadderButton } from './leave-ladder-button.tsx';

interface LadderActionProps {
  viewId: string | undefined;
}

/**
 * How a user gets in or out of a ladder: they join or leave a guild's, and follow any other
 * that isn't theirs. Nothing until it is known whose it is, and whether it is a guild's.
 */
export function LadderAction({ viewId }: Readonly<LadderActionProps>) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { isOwner, isSomeoneElses } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);

  if (!viewId || group === undefined) return null;
  if (isOwner && group) return <LeaveLadderButton viewId={viewId} viewName={viewName} />;
  if (isAuthenticated && !isSomeoneElses) return null;

  return group ? (
    <JoinLadderButton viewId={viewId} viewName={viewName} group={group} />
  ) : (
    <FollowLadderButton viewId={viewId} />
  );
}
