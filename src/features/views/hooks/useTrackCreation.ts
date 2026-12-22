import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/hooks.ts';
import { creationEnded, creationIncomplete } from '@/app/creatingViewsSlice.ts';
import { pollOperation, viewKeys } from '@/features/views/api/viewQueries.ts';
import { View } from '@/features/views/model/view.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';

const GUILD_POLL = { intervalMs: 5000, maxAttempts: 12 };
const BACKGROUND_POLL = { intervalMs: 15000, maxAttempts: 20 };

/**
 * Waits for a ladder to be created and tells how it went. A guild that takes too long is
 * marked as incomplete, and waited for at a slower pace.
 */
export const useTrackCreation = ({ operationId, simpleView, status }: View) => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const { id: viewId, name } = simpleView;
  const isGuild = simpleView.extraArguments?.isGuild ?? false;
  const isIncomplete = status === 'incomplete';

  useEffect(() => {
    if (!operationId) return;
    const controller = new AbortController();
    const { signal } = controller;

    // Also the lists out of sight, so the ladder is already there when the user goes back to them.
    const refreshLists = () =>
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList(), refetchType: 'all' });

    const showUnconfirmed = () =>
      showError(`We couldn't confirm that ${name} was created. Check your list in a few minutes.`, {
        isSticky: true,
      });

    const track = async () => {
      const foregroundPoll = isGuild ? GUILD_POLL : {};
      const result = await pollOperation(operationId, {
        ...(isIncomplete ? BACKGROUND_POLL : foregroundPoll),
        signal,
      });
      if (signal.aborted) return;
      if (isGuild && result.timedOut) {
        if (isIncomplete) return;
        dispatch(creationIncomplete(viewId));
        await refreshLists();
        return;
      }
      await refreshLists();
      if (signal.aborted) return;
      dispatch(creationEnded(viewId));
      if (result.status !== 'COMPLETED') {
        if (result.timedOut) showUnconfirmed();
        else if (isIncomplete) showError(`${name} failed to sync`);
        else showError(`Failed to create ${name}`, { isSticky: true });
      } else if (isIncomplete) showInfo(`${name} is ready`);
    };

    track().catch(async () => {
      if (signal.aborted || isIncomplete) return;
      await refreshLists();
      if (signal.aborted) return;
      dispatch(creationEnded(viewId));
      showUnconfirmed();
    });

    return () => controller.abort();
  }, [
    operationId,
    viewId,
    name,
    isGuild,
    isIncomplete,
    dispatch,
    queryClient,
    showError,
    showInfo,
  ]);
};
