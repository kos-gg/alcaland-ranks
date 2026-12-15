import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, Copy, X } from 'lucide-react';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import './invite-ladder-dialog.css';

interface InviteLadderDialogProps {
  name: string;
  url: string;
  onClose: () => void;
}

/**
 * Shows an invitation link to copy. Copying is its own click: Safari refuses to write to the
 * clipboard once the link has been waited for.
 */
export function InviteLadderDialog({ name, url, onClose }: Readonly<InviteLadderDialogProps>) {
  const [isCopied, setIsCopied] = useState(false);

  const copy = async (input: HTMLInputElement | null) => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch {
      // Left selected, for the user to copy it themselves.
      input?.select();
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form">
          <div className="dialog-header invite-ladder-header">
            <Dialog.Title className="dialog-title">Invite to {name}</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="invite-ladder-text">
            Whoever opens this link can become an owner of the ladder, as you are. It expires in 1
            hour and works for one person.
          </Dialog.Description>
          <form
            className="invite-ladder-link"
            onSubmit={(e) => {
              e.preventDefault();
              copy(e.currentTarget.elements.namedItem('url') as HTMLInputElement);
            }}
          >
            <input
              name="url"
              className="form-input"
              value={url}
              readOnly
              aria-label="Invitation link"
              onFocus={(e) => e.currentTarget.select()}
            />
            <button
              type="submit"
              className="btn-icon btn-icon-primary invite-ladder-copy"
              aria-label={isCopied ? 'Copied' : 'Copy link'}
              title={isCopied ? 'Copied' : 'Copy link'}
            >
              {isCopied ? (
                <Check className="invite-ladder-copy-icon" />
              ) : (
                <Copy className="invite-ladder-copy-icon" />
              )}
            </button>
          </form>
          <div className="dialog-footer">
            <Dialog.Close className="btn btn-quiet">Done</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
