import * as Dialog from '@radix-ui/react-dialog';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import './leave-ladder-dialog.css';

interface LeaveLadderDialogProps {
  name: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before the last owner of a guild's ladder leaves it, since that deletes it. */
export function LeaveLadderDialog({ name, onConfirm, onClose }: Readonly<LeaveLadderDialogProps>) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form" role="alertdialog">
          <Dialog.Title className="dialog-title">Leave {name}?</Dialog.Title>
          <Dialog.Description className="leave-ladder-text">
            You're its last owner, so leaving deletes the ladder.
          </Dialog.Description>
          <div className="dialog-footer">
            <Dialog.Close className="btn btn-quiet">Cancel</Dialog.Close>
            <button type="button" className="btn btn-danger" onClick={onConfirm}>
              Leave and delete
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
