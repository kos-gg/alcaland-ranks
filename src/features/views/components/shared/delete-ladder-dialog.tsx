import * as Dialog from '@radix-ui/react-dialog';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';

interface DeleteLadderDialogProps {
  name: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before a ladder only its owner has is deleted: there is no getting it back. */
export function DeleteLadderDialog({
  name,
  onConfirm,
  onClose,
}: Readonly<DeleteLadderDialogProps>) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form" role="alertdialog">
          <Dialog.Title className="dialog-title">Delete {name}?</Dialog.Title>
          <Dialog.Description className="dialog-text">
            The ladder is gone for good, for whoever follows it too.
          </Dialog.Description>
          <div className="dialog-footer">
            <Dialog.Close className="btn btn-quiet">Cancel</Dialog.Close>
            <button type="button" className="btn btn-danger" onClick={onConfirm}>
              Delete
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
