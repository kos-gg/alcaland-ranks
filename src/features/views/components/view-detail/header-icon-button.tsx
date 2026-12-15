import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import './header-icon-button.css';

interface HeaderIconButtonProps {
  /** Its name: shown as a tooltip when pointed at or focused, and read out always. */
  label: string;
  /** The icon, or what stands in for it (Sync's countdown). */
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Working on it: a spinner instead of the icon, and no second click. */
  isBusy?: boolean;
}

/** A button of the ladder's header that is only an icon. */
export function HeaderIconButton({
  label,
  children,
  onClick,
  disabled = false,
  isBusy = false,
}: Readonly<HeaderIconButtonProps>) {
  return (
    <button
      className="header-icon-button"
      onClick={onClick}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
    >
      {isBusy ? <Loader2 className="header-icon spin" /> : children}
      <span className="header-icon-button-tooltip">{label}</span>
    </button>
  );
}
