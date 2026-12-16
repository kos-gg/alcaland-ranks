import { RefreshCw } from 'lucide-react';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import { HeaderIconButton } from './header-icon-button.tsx';

/** Sync among the ladder's actions: what it will do, or how long until it can run again. */
export function HeaderSync({
  sync,
  isBlocked,
}: Readonly<{ sync: SyncViewResult; isBlocked: boolean }>) {
  const { isRunning, isDisabled, countdownLabel, statusMessage, triggerSync } = sync;
  const nextSync = countdownLabel && `Next sync in ${countdownLabel}`;
  const text = isRunning ? 'Syncing...' : (nextSync ?? 'Sync now');
  // Its name says why it is waiting, when the status says so.
  const label = statusMessage && !isRunning ? `${statusMessage}. ${text}` : text;

  return (
    <HeaderIconButton
      label={label}
      text={text}
      onClick={triggerSync}
      disabled={isDisabled || isBlocked}
    >
      <RefreshCw className={`header-icon${isRunning ? ' spin' : ''}`} />
    </HeaderIconButton>
  );
}
