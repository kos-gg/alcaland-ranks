import { Link, Loader2 } from 'lucide-react';
import { useInviteToLadder } from '@/features/views/hooks/useInviteToLadder.ts';
import { InviteLadderDialog } from './invite-ladder-dialog.tsx';
import './header-icon-button.css';

interface InviteLadderButtonProps {
  viewId: string;
  viewName: string;
}

/** Gives an owner a link that makes someone else one more owner of the ladder. */
export function InviteLadderButton({ viewId, viewName }: Readonly<InviteLadderButtonProps>) {
  const { invite, isInviting, url, close } = useInviteToLadder(viewId);

  return (
    <>
      <button
        className="header-icon-button"
        onClick={invite}
        disabled={isInviting}
        aria-busy={isInviting}
      >
        {isInviting ? <Loader2 className="header-icon spin" /> : <Link className="header-icon" />}
        <span className="header-icon-button-tooltip">Invite</span>
      </button>
      {url && <InviteLadderDialog name={viewName} url={url} onClose={close} />}
    </>
  );
}
