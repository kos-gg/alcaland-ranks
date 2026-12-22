import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts';
import { selectUsername } from '@/app/authSlice.ts';
import { creationEnded } from '@/app/creatingViewsSlice.ts';
import { deletionEnded, deletionStarted } from '@/app/deletingViewsSlice.ts';
import { syncEnded } from '@/app/syncingViewsSlice.ts';
import { userRequest } from '@/shared/api/httpClient.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import {
  fetchCurrentOwners,
  forgetView,
  OWNER_POLL_INTERVAL_MS,
  pollOperation,
  viewKeys,
} from '@/features/views/api/viewQueries.ts';
import { whenLeaving } from '@/features/views/model/leaving.ts';
import { useGoToOwnLadders } from './useGoToOwnLadders.ts';

/**
 * Takes the user out of the owners of the ladder they have open. Its last owner has to
 * confirm it, since that deletes the ladder, and is then taken to their list.
 */
export function useLeaveLadder(viewId: string, name: string) {
  const dispatch = useAppDispatch();
  const username = useAppSelector(selectUsername);
  const goToOwnLadders = useGoToOwnLadders();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const [isConfirming, setIsConfirming] = useState(false);

  const detailKey = viewKeys.detail(viewId);

  const { mutate, isPending } = useMutation({
    mutationFn: async (isConfirmed: boolean) => {
      const leaving = whenLeaving(await fetchCurrentOwners(queryClient, viewId), username);
      if (leaving === 'not-an-owner') return;

      const isLastOwner = leaving === 'last-owner';
      if (isLastOwner && !isConfirmed) {
        setIsConfirming(true);
        return;
      }

      // The list marks it too, if the user goes there meanwhile.
      dispatch(deletionStarted(viewId));
      try {
        const { id } = await userRequest<{ id: string }>('DELETE', `/views/${viewId}`);
        const { status } = await pollOperation(id, { intervalMs: OWNER_POLL_INTERVAL_MS });
        if (status !== 'COMPLETED') throw new Error('The ladder could not be left');

        showInfo(isLastOwner ? `${name} deleted` : `You left ${name}`);
        dispatch(creationEnded(viewId));
        if (isLastOwner) {
          dispatch(syncEnded(viewId));
          goToOwnLadders();
          forgetView(queryClient, viewId);
        } else await queryClient.invalidateQueries({ queryKey: detailKey });
      } finally {
        await queryClient.invalidateQueries({ queryKey: viewKeys.ownList(), refetchType: 'all' });
        dispatch(deletionEnded(viewId));
      }
    },
    onError: () => showError('Failed to leave ladder — please try again'),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
    },
  });

  return {
    leave: () => mutate(false),
    isLeaving: isPending,
    /** Whether the last owner is being asked to confirm it. */
    isConfirming,
    confirm: () => {
      setIsConfirming(false);
      mutate(true);
    },
    cancel: () => setIsConfirming(false),
  };
}
