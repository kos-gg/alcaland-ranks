import { LogOut } from 'lucide-react';
import { LeaveLadderDialog } from '@/features/views/components/shared/leave-ladder-dialog.tsx';
import { useLeaveLadder } from '@/features/views/hooks/useLeaveLadder.ts';
import { HeaderIconButton } from './header-icon-button.tsx';

interface LeaveLadderButtonProps {
  viewId: string;
  viewName: string;
}

/** Takes the user out of the owners of a ladder. */
export function LeaveLadderButton({ viewId, viewName }: Readonly<LeaveLadderButtonProps>) {
  const { leave, isLeaving, isConfirming, confirm, cancel } = useLeaveLadder(viewId, viewName);

  return (
    <>
      <HeaderIconButton label="Leave" onClick={leave} isBusy={isLeaving}>
        <LogOut className="header-icon" />
      </HeaderIconButton>
      {isConfirming && <LeaveLadderDialog name={viewName} onConfirm={confirm} onClose={cancel} />}
    </>
  );
}
