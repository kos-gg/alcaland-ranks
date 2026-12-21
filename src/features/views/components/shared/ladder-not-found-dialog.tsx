import * as Dialog from '@radix-ui/react-dialog';
import { useLocation, useNavigate } from 'react-router-dom';
import { isLadderNotFound } from '@/features/views/model/not-found.ts';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';

export function LadderNotFoundDialog() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();

  if (!isLadderNotFound(state)) return null;

  const close = () => navigate(pathname, { replace: true, state: null });

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form">
          <Dialog.Title className="dialog-title">Ladder not found</Dialog.Title>
          <Dialog.Description className="dialog-text">
            This ladder doesn't exist or was deleted.
          </Dialog.Description>
          <div className="dialog-footer">
            <Dialog.Close className="btn btn-primary">Understood</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
