import { Trash2 } from 'lucide-react';
import { DeleteLadderDialog } from '@/features/views/components/shared/delete-ladder-dialog.tsx';
import { useLeaveLadder } from '@/features/views/hooks/useLeaveLadder.ts';
import { HeaderButton } from './header-button.tsx';

interface DeleteLadderButtonProps {
  viewId: string;
  viewName: string;
}

/**
 * Deletes a ladder only the user owns. It is their leaving it as its last owner, so it goes by
 * the owners it has now: someone who joined it since only makes it a leaving.
 */
export function DeleteLadderButton({ viewId, viewName }: Readonly<DeleteLadderButtonProps>) {
  const { leave, isLeaving, isConfirming, confirm, cancel } = useLeaveLadder(viewId, viewName);

  return (
    <>
      <HeaderButton label="Delete" onClick={leave} isBusy={isLeaving}>
        <Trash2 className="header-icon" />
      </HeaderButton>
      {isConfirming && <DeleteLadderDialog name={viewName} onConfirm={confirm} onClose={cancel} />}
    </>
  );
}
