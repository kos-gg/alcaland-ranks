import { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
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

function readStoredCooldown(viewId: string | undefined): Date | null {
  if (!viewId) return null;
  const stored = localStorage.getItem(cooldownKey(viewId));
  if (!stored) return null;
  const date = new Date(stored);
  return date > new Date() ? date : null;
}

export interface SyncViewResult {
  isRunning: boolean;
  isDisabled: boolean;
  countdownLabel: string | null;
  statusMessage: string | null;
  triggerSync: () => void;
}

export function useSyncView(viewId: string | undefined): SyncViewResult {
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const abortRef = useRef<AbortController | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [retryAfter, setRetryAfter] = useState<Date | null>(() => readStoredCooldown(viewId));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const setTick = useState(0)[1];
  useEffect(() => {
    if (!retryAfter) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [retryAfter, setTick]);

  const secondsLeft =
    retryAfter === null ? null : Math.max(0, Math.ceil((retryAfter.getTime() - Date.now()) / 1000));

  useEffect(() => {
    if (secondsLeft !== 0) return;
    setRetryAfter(null);
    setStatusMessage(null);
    if (viewId) localStorage.removeItem(cooldownKey(viewId));
  }, [secondsLeft, viewId]);

  const waitForTask = async (id: string, taskId: string, signal: AbortSignal) => {
    const task = await pollSyncTask(taskId, SLOW_AFTER_MS, signal);
    if (task) return task;
    showInfo('This sync is taking longer than usual. Hang on a little longer.');
    const ladder = queryClient.getQueryData<ViewDataResponse<unknown>>(viewKeys.data(id));
    const limitMs = ladderLimitMs(ladder?.extraArguments?.isGuild ?? false, ladder?.data?.length);
    return pollSyncTask(taskId, limitMs - SLOW_AFTER_MS, signal);
  };

  const triggerSync = async () => {
    if (!viewId || isRunning || secondsLeft !== null) return;

    const controller = new AbortController();
    abortRef.current = controller;

    setIsRunning(true);
    setStatusMessage(null);

    try {
      const { id: taskId } = await createSyncTask(viewId);
      const task = await waitForTask(viewId, taskId, controller.signal);
      if (!task) {
        queryClient.invalidateQueries({ queryKey: viewKeys.data(viewId) });
        showInfo('This ladder is taking longer than expected. Check it in a few minutes.');
        return;
      }
      const { status, retryAfter: retryAfterStr } = task.taskStatus;

      if (status === 'SUCCESSFUL') {
        queryClient.invalidateQueries({ queryKey: viewKeys.data(viewId) });
        showInfo('Ladder synced');

        if (retryAfterStr) {
          const date = new Date(retryAfterStr);
          setRetryAfter(date);
          localStorage.setItem(cooldownKey(viewId), date.toISOString());
        } else {
          setStatusMessage('Synced successfully');
        }
      } else if (retryAfterStr) {
        const date = new Date(retryAfterStr);
        setRetryAfter(date);
        localStorage.setItem(cooldownKey(viewId), date.toISOString());
        setStatusMessage('Synced too recently');
      } else {
        setStatusMessage('Sync failed');
        showError('Ladder sync failed');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setStatusMessage('Sync failed — please try again');
      showError('Ladder sync failed, please try again');
    } finally {
      if (!controller.signal.aborted) setIsRunning(false);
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
