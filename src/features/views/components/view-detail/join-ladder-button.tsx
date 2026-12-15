import { UserPlus } from 'lucide-react';
import { useRequireLogin } from '@/features/auth/useRequireLogin.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { useJoinLadder } from '@/features/views/hooks/useJoinLadder.ts';
import { HeaderIconButton } from './header-icon-button.tsx';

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
    <HeaderIconButton
      label="Join"
      onClick={() => requireLogin(() => join(group, viewName))}
      isBusy={isJoining}
    >
      <UserPlus className="header-icon" />
    </HeaderIconButton>
  );
}
