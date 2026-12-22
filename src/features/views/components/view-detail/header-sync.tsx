import { Clock, RefreshCw } from 'lucide-react';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { HeaderButton } from './header-button.tsx';

/** Sync among the ladder's actions: what it will do, or how long until it can run again. */
export function HeaderSync({
  sync,
  isBlocked,
}: Readonly<{ sync: SyncViewResult; isBlocked: boolean }>) {
  const { isRunning, isDisabled, countdownLabel, statusMessage, triggerSync } = sync;
  const nextSync = countdownLabel && `Next sync in ${countdownLabel}`;
  const text = isRunning ? 'Syncing...' : (nextSync ?? 'Sync');
  // Its name says why it is waiting, when the status says so.
  const label = statusMessage && !isRunning ? `${statusMessage}. ${text}` : text;

  return (
    <HeaderButton
      label={label}
      text={text}
      onClick={triggerSync}
      // The ladder syncs on its own: Sync is there, not pushed.
      quiet
      disabled={isDisabled || isBlocked}
      // Sync is ad hoc: the ladder brings itself up to date anyway.
      info={
        <>
          <Clock className="header-button-info-icon" aria-hidden={true} />
          Syncs every couple of hours automatically
        </>
      }
    >
      <RefreshCw className={`header-icon${isRunning ? ' spin' : ''}`} />
    </HeaderButton>
  );
}
