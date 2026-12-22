import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/app/hooks.ts';
import { creationEnded, creationIncomplete } from '@/app/creatingViewsSlice.ts';
import { pollOperation, viewKeys, ViewsPage } from '@/features/views/api/viewQueries.ts';
import { UncheckedEntity } from '@/features/views/api/view-types.ts';
import { creationLimitMs, USABLE_AFTER_MS } from '@/features/views/model/creation-wait.ts';
import { View } from '@/features/views/model/view.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';

const POLL_INTERVAL_MS = 2000;
const GUILD_POLL_INTERVAL_MS = 5000;

/**
 * Waits for a ladder to be created and tells how it went. One that takes a while is marked as
 * incomplete, and waited for until its limit.
 */
export const useTrackCreation = (
  { operationId, simpleView, status }: View,
  formatEntity: (entity: UncheckedEntity) => string,
) => {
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

    const listedMemberCount = () =>
      queryClient
        .getQueriesData<ViewsPage>({ queryKey: viewKeys.ownList() })
        .flatMap(([, page]) => page?.views ?? [])
        .find((v) => v.simpleView.id === viewId)?.simpleView.entitiesIds.length;

    const waitFor = (ms: number) => {
      const intervalMs = isGuild ? GUILD_POLL_INTERVAL_MS : POLL_INTERVAL_MS;
      return pollOperation(operationId, {
        intervalMs,
        maxAttempts: Math.ceil(ms / intervalMs),
        signal,
      });
    };

    const waitUntilLimit = async () => {
      await refreshLists();
      return waitFor(creationLimitMs(isGuild, listedMemberCount()) - USABLE_AFTER_MS);
    };

    const track = async () => {
      const result = await (isIncomplete ? waitUntilLimit() : waitFor(USABLE_AFTER_MS));
      if (signal.aborted) return;
      if (result.timedOut && !isIncomplete) {
        dispatch(creationIncomplete(viewId));
        return;
      }
      await refreshLists();
      if (signal.aborted) return;
      dispatch(creationEnded(viewId));
      if (result.status !== 'COMPLETED') {
        if (result.timedOut) showUnconfirmed();
        else {
          showError(isIncomplete ? `${name} failed to sync` : `Failed to create ${name}`, {
            isSticky: true,
          });
        }
        return;
      }
      if (isIncomplete) showInfo(`${name} is ready`);
      const leftOut = (result.uncheckedEntities ?? []).map(formatEntity);
      if (leftOut.length > 0) {
        showError(`${leftOut.join(', ')} couldn't be added to ${name}. Try again from Edit.`, {
          isSticky: true,
        });
      }
    };

    track().catch(async () => {
      if (signal.aborted) return;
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
    formatEntity,
    dispatch,
    queryClient,
    showError,
    showInfo,
  ]);
};
