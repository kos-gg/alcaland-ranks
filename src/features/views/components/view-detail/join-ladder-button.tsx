import { UserPlus } from 'lucide-react';
import { useRequireLogin } from '@/features/auth/useRequireLogin.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { useJoinLadder } from '@/features/views/hooks/useJoinLadder.ts';
import { HeaderButton } from './header-button.tsx';

interface JoinLadderButtonProps {
  viewId: string;
  /** What the game asks for to join it. */
  ladder: NewLadder;
}

/** Makes the user one more owner of a guild's ladder. */
export function JoinLadderButton({ viewId, ladder }: Readonly<JoinLadderButtonProps>) {
  const requireLogin = useRequireLogin();
  const { join, isJoining } = useJoinLadder(viewId);

  return (
    <HeaderButton label="Join" onClick={() => requireLogin(() => join(ladder))} isBusy={isJoining}>
      <UserPlus className="header-icon" />
    </HeaderButton>
  );
}
