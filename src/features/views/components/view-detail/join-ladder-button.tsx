import { Loader2, UserPlus } from 'lucide-react';
import { useRequireLogin } from '@/features/auth/useRequireLogin.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { useJoinLadder } from '@/features/views/hooks/useJoinLadder.ts';

interface JoinLadderButtonProps {
  viewId: string;
  viewName: string;
  group: ViewGroup;
}

/** Makes the user one more owner of a guild's ladder. */
export function JoinLadderButton({ viewId, viewName, group }: Readonly<JoinLadderButtonProps>) {
  const requireLogin = useRequireLogin();
  const { join, isJoining } = useJoinLadder(viewId);

  return (
    <button
      className="header-join-button"
      onClick={() => requireLogin(() => join(group, viewName))}
      disabled={isJoining}
      aria-busy={isJoining}
      title="Join this guild's ladder"
    >
      {isJoining ? <Loader2 className="header-icon spin" /> : <UserPlus className="header-icon" />}
      <span className="header-button-text">Join</span>
    </button>
  );
}
