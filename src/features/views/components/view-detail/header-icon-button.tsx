import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import './header-icon-button.css';

interface HeaderIconButtonProps {
  /** Its name: read out always, and shown as a tooltip when it says more than the text. */
  label: string;
  /** What the button shows beside its icon; the label, if not given. */
  text?: string;
  /** The icon. */
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Working on it: a spinner instead of the icon, and no second click. */
  isBusy?: boolean;
}

/** A button of the ladder's header: an icon and what it does. */
export function HeaderIconButton({
  label,
  text,
  children,
  onClick,
  disabled = false,
  isBusy = false,
}: Readonly<HeaderIconButtonProps>) {
  const shown = text ?? label;

  return (
    <button
      className="header-icon-button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
    >
      {isBusy ? <Loader2 className="header-icon spin" /> : children}
      <span className="header-icon-button-text" aria-hidden={true}>
        {shown}
      </span>
      {shown !== label && (
        <span className="header-icon-button-tooltip" aria-hidden={true}>
          {label}
        </span>
      )}
    </button>
  );
}
