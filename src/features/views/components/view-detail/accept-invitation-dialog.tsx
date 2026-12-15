import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Ban, Check, Loader2, X } from 'lucide-react';
import { useRequireLogin } from '@/features/auth/useRequireLogin.ts';
import { useAcceptInvitation } from '@/features/views/hooks/useAcceptInvitation.ts';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import './accept-invitation-dialog.css';

interface AcceptInvitationDialogProps {
  viewId: string;
  viewName: string;
  token: string;
  dropToken: () => void;
}

/**
 * Offers to become one more owner of the ladder whose invitation link was opened. Not now only
 * takes the invitation off the link: it stays valid until it expires.
 */
export function AcceptInvitationDialog({
  viewId,
  viewName,
  token,
  dropToken,
}: Readonly<AcceptInvitationDialogProps>) {
  const requireLogin = useRequireLogin();
  const { accept, isAccepting } = useAcceptInvitation(viewId, dropToken);
  const acceptRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && dropToken()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="dialog-panel dialog-panel--form"
          // The answer it asks for, rather than the close button that comes first.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            acceptRef.current?.focus();
          }}
        >
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">
              Invited to {viewName.charAt(0).toUpperCase() + viewName.slice(1)}
            </Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="dialog-text">
            You've been invited to be an owner of {viewName}. You'll be able to edit its characters
            and invite others.
          </Dialog.Description>
          <div className="dialog-footer">
            <Dialog.Close className="btn btn-quiet accept-invitation-btn">
              <Ban className="accept-invitation-icon" />
              Not now
            </Dialog.Close>
            <button
              ref={acceptRef}
              type="button"
              className="btn btn-primary accept-invitation-btn"
              // Not `disabled`, which would throw its focus to the whole panel.
              onClick={() => !isAccepting && requireLogin(() => accept(viewName, token))}
              aria-disabled={isAccepting}
              aria-busy={isAccepting}
            >
              {isAccepting ? (
                <Loader2 className="accept-invitation-icon spin" />
              ) : (
                <Check className="accept-invitation-icon" />
              )}
              Accept
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
