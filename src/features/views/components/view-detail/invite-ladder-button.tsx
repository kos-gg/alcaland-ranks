import { UserPlus } from 'lucide-react';
import { useInviteToLadder } from '@/features/views/hooks/useInviteToLadder.ts';
import { HeaderIconButton } from './header-icon-button.tsx';
import { InviteLadderDialog } from './invite-ladder-dialog.tsx';

interface InviteLadderButtonProps {
  viewId: string;
  viewName: string;
}

/** Gives an owner a link that makes someone else one more owner of the ladder. */
export function InviteLadderButton({ viewId, viewName }: Readonly<InviteLadderButtonProps>) {
  const { invite, isInviting, url, close } = useInviteToLadder(viewId);

  return (
    <>
      <HeaderIconButton label="Invite" onClick={invite} isBusy={isInviting}>
        <UserPlus className="header-icon" />
      </HeaderIconButton>
      {url && <InviteLadderDialog name={viewName} url={url} onClose={close} />}
    </>
  );
}
