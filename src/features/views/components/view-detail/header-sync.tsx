import { RefreshCw } from 'lucide-react';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { HeaderIconButton } from './header-icon-button.tsx';

/** Sync as the header shows it: an icon, or the countdown to when it can run again. */
export function HeaderSync({
  sync,
  isBlocked,
}: Readonly<{ sync: SyncViewResult; isBlocked: boolean }>) {
  const { isRunning, isDisabled, countdownLabel, statusMessage, triggerSync } = sync;
  const nextSync = countdownLabel && `Next sync in ${countdownLabel}`;
  const label = isRunning
    ? 'Syncing...'
    : (nextSync && (statusMessage ? `${statusMessage}. ${nextSync}` : nextSync)) ||
      (statusMessage ?? 'Sync');

  return (
    <HeaderIconButton
      label={label}
      iconOnly
      onClick={triggerSync}
      disabled={isDisabled || isBlocked}
    >
      {countdownLabel && !isRunning ? (
        <span className="header-countdown" aria-hidden={true}>
          {countdownLabel}
        </span>
      ) : (
        <RefreshCw className={`header-icon${isRunning ? ' spin' : ''}`} />
      )}
    </HeaderIconButton>
  );
}
