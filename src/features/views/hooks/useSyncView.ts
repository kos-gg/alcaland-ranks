import { useState, useEffect } from 'react';
import { useStore } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts';
import type { RootState } from '@/app/store';
import { selectIsSyncing, syncEnded, syncStarted } from '@/app/syncingViewsSlice.ts';
import { createSyncTask, pollSyncTask } from '@/features/views/api/taskApi';
import { ViewDataResponse } from '@/features/views/api/view-types.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { ladderLimitMs, SLOW_AFTER_MS } from '@/features/views/model/ladder-wait.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';

function formatCountdown(seconds: number): string {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  return `${seconds}s`;
}

const cooldownKey = (viewId: string) => `alcaland:cooldown:${viewId}`;

export interface SyncViewResult {
  isRunning: boolean;
  isDisabled: boolean;
  countdownLabel: string | null;
  statusMessage: string | null;
  triggerSync: () => void;
}

/**
 * Syncs a ladder on demand. It goes on when the user leaves the ladder: it is still syncing when
 * they return, and they are told how it went wherever they are.
 */
export function useSyncView(viewId: string | undefined): SyncViewResult {
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const isRunning = useAppSelector(selectIsSyncing(viewId ?? ''));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const retryAfter = viewId ? localStorage.getItem(cooldownKey(viewId)) : null;
  const msLeft = retryAfter ? Date.parse(retryAfter) - Date.now() : 0;
  const secondsLeft = msLeft > 0 ? Math.ceil(msLeft / 1000) : null;

  const setTick = useState(0)[1];
  useEffect(() => {
    if (!retryAfter) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [retryAfter, setTick]);

  const isCooldownOver = retryAfter !== null && secondsLeft === null;
  useEffect(() => {
    if (!viewId || !isCooldownOver) return;
    localStorage.removeItem(cooldownKey(viewId));
    setStatusMessage(null);
  }, [isCooldownOver, viewId]);

  const triggerSync = async () => {
    if (!viewId || isRunning || secondsLeft !== null) return;

    const ladder = queryClient.getQueryData<ViewDataResponse<unknown>>(viewKeys.data(viewId));
    const name = ladder?.viewName || 'Ladder';
    // Deleting the ladder drops it from the store: there is nothing left to tell.
    const isStillSyncing = () => selectIsSyncing(viewId)(store.getState());

    const waitForTask = async (taskId: string) => {
      const task = await pollSyncTask(taskId, SLOW_AFTER_MS);
      if (task || !isStillSyncing()) return task;
      showInfo(`${name} is taking longer than usual to sync. Hang on a little longer.`);
      const limitMs = ladderLimitMs(ladder?.extraArguments?.isGuild ?? false, ladder?.data?.length);
      return pollSyncTask(taskId, limitMs - SLOW_AFTER_MS);
    };

    dispatch(syncStarted(viewId));
    setStatusMessage(null);

    try {
      const { id: taskId } = await createSyncTask(viewId);
      const task = await waitForTask(taskId);
      if (!isStillSyncing()) return;
      if (!task) {
        queryClient.invalidateQueries({ queryKey: viewKeys.data(viewId) });
        showInfo(`${name} is taking longer than expected. Check it in a few minutes.`);
        return;
      }
      const { status, retryAfter: nextSync } = task.taskStatus;
      if (nextSync) localStorage.setItem(cooldownKey(viewId), nextSync);

      if (status === 'SUCCESSFUL') {
        queryClient.invalidateQueries({ queryKey: viewKeys.data(viewId) });
        showInfo(`${name} synced`);
        if (!nextSync) setStatusMessage('Synced successfully');
      } else if (nextSync) {
        setStatusMessage('Synced too recently');
      } else {
        setStatusMessage('Sync failed');
        showError(`${name} failed to sync`);
      }
    } catch {
      if (!isStillSyncing()) return;
      setStatusMessage('Sync failed — please try again');
      showError(`${name} failed to sync, please try again`);
    } finally {
      dispatch(syncEnded(viewId));
    }
  };

  return {
    isRunning,
    isDisabled: isRunning || secondsLeft !== null,
    countdownLabel: secondsLeft === null ? null : formatCountdown(secondsLeft),
    statusMessage,
    triggerSync,
  };
}
