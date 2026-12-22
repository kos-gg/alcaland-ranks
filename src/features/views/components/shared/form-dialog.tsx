import { FormEvent, ReactNode, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { firstField, hasOpenPopupInside, hasTouchKeyboard } from './dialog.ts';
import './dialog.css';
import './form-controls.css';

interface FormDialogProps {
  title: string;
  /** None when there is nothing to send, and `action` takes its place. */
  submitLabel: string | null;
  canSubmit: boolean;
  /** Why the form can't be sent yet, as the button's tooltip. */
  blockedHint?: string;
  /** Another way on, before the submit button. */
  action?: ReactNode;
  /** Something would be lost by closing, so a click outside doesn't. */
  hasChanges: boolean;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
  /** The fields, and the error if there is one. */
  children: ReactNode;
}

/** The frame of the dialogs that create and edit a ladder: title, form and submit button. */
export function FormDialog({
  title,
  submitLabel,
  canSubmit,
  blockedHint,
  action,
  hasChanges,
  onSubmit,
  onClose,
  children,
}: Readonly<FormDialogProps>) {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          ref={panelRef}
          className="dialog-panel dialog-panel--form"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            // Ready to type, except where that would bring up a keyboard over the dialog.
            if (hasTouchKeyboard()) return;
            e.preventDefault();
            firstField(panelRef.current)?.focus();
          }}
          onInteractOutside={(e) => {
            if (hasChanges) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            // Escape closes an open realm list first.
            if (hasOpenPopupInside(panelRef.current)) e.preventDefault();
          }}
        >
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">{title}</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={onSubmit}>
            <div className="form-content">{children}</div>

            <div className="dialog-footer">
              {action}
              {submitLabel !== null && (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!canSubmit}
                  title={canSubmit ? undefined : blockedHint}
                >
                  {submitLabel}
                </button>
              )}
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
