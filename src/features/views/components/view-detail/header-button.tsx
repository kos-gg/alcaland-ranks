import { ReactNode, useId } from 'react';
import { Info, Loader2 } from 'lucide-react';
import './header-button.css';

interface HeaderButtonProps {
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
  /** More about it, behind an info icon after the text: seen when the icon is pointed at,
      read out as the button's description. */
  info?: ReactNode;
  /** Without a border, for what the header offers but doesn't push, as Sync. */
  quiet?: boolean;
  /** A toggle that is on, as Following: filled, and read out as pressed. */
  pressed?: boolean;
}

/** A button of the ladder's header: an icon and what it does. */
export function HeaderButton({
  label,
  text,
  children,
  onClick,
  disabled = false,
  isBusy = false,
  info,
  quiet = false,
  pressed,
}: Readonly<HeaderButtonProps>) {
  const shown = text ?? label;
  const infoId = useId();

  return (
    <button
      className={`header-button${quiet ? ' header-button--quiet' : ''}${pressed ? ' header-button--pressed' : ''}`}
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
      aria-describedby={info ? infoId : undefined}
    >
      {isBusy ? <Loader2 className="header-icon spin" /> : children}
      <span className="header-button-text" aria-hidden={true}>
        {shown}
      </span>
      {info && (
        <>
          <Info className="header-button-info" aria-hidden={true} />
          <span id={infoId} className="header-button-info-tip">
            {info}
          </span>
        </>
      )}
      {shown !== label && (
        <span className="header-button-tooltip" aria-hidden={true}>
          {label}
        </span>
      )}
    </button>
  );
}
