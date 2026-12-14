import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { FollowLadderButton } from './follow-ladder-button.tsx';
import { JoinLadderButton } from './join-ladder-button.tsx';

interface LadderActionProps {
  viewId: string | undefined;
}

/**
 * What a user can do with someone else's ladder: join a guild's, follow any other. Nothing
 * until it is known to be someone else's, and whether it is a guild's.
 */
export function LadderAction({ viewId }: Readonly<LadderActionProps>) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { isSomeoneElses } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);

  if (!viewId || group === undefined) return null;
  if (isAuthenticated && !isSomeoneElses) return null;

  return group ? (
    <JoinLadderButton viewId={viewId} viewName={viewName} group={group} />
  ) : (
    <FollowLadderButton viewId={viewId} />
  );
}
