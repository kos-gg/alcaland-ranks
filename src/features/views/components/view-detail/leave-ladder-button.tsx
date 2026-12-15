import { Loader2, LogOut } from 'lucide-react';
import { LeaveLadderDialog } from '@/features/views/components/shared/leave-ladder-dialog.tsx';
import { useLeaveLadder } from '@/features/views/hooks/useLeaveLadder.ts';
import './header-icon-button.css';

interface LeaveLadderButtonProps {
  viewId: string;
  viewName: string;
}

/** Takes the user out of the owners of a guild's ladder. */
export function LeaveLadderButton({ viewId, viewName }: Readonly<LeaveLadderButtonProps>) {
  const { leave, isLeaving, isConfirming, confirm, cancel } = useLeaveLadder(viewId, viewName);

  return (
    <>
      <button
        className="header-icon-button"
        onClick={leave}
        disabled={isLeaving}
        aria-busy={isLeaving}
      >
        {isLeaving ? <Loader2 className="header-icon spin" /> : <LogOut className="header-icon" />}
        <span className="header-icon-button-tooltip">Leave</span>
      </button>
      {isConfirming && <LeaveLadderDialog name={viewName} onConfirm={confirm} onClose={cancel} />}
    </>
  );
}
