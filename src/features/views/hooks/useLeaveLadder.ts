import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '@/app/hooks.ts';
import { selectUsername } from '@/app/authSlice.ts';
import { userRequest } from '@/shared/api/httpClient.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import {
  fetchView,
  OWNER_POLL_INTERVAL_MS,
  pollOperation,
  viewKeys,
} from '@/features/views/api/viewQueries.ts';
import { useGoToOwnLadders } from './useGoToOwnLadders.ts';

/**
 * Takes the user out of the owners of the guild ladder they have open. Its last owner has to
 * confirm it, since that deletes the ladder, and is then taken to their list.
 */
export function useLeaveLadder(viewId: string, name: string) {
  const username = useAppSelector(selectUsername);
  const goToOwnLadders = useGoToOwnLadders();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const [isConfirming, setIsConfirming] = useState(false);

  const detailKey = viewKeys.detail(viewId);

  const { mutate, isPending } = useMutation({
    mutationFn: async (isConfirmed: boolean) => {
      // Asked again, as others may have left since the page was opened. An admin who is no
      // longer an owner must not go on either: for them it would delete the ladder.
      const { owners } = await queryClient.fetchQuery({
        queryKey: detailKey,
        queryFn: () => fetchView(viewId),
        staleTime: 0,
      });
      if (!username || !owners.includes(username)) return;

      const isLastOwner = owners.length === 1;
      if (isLastOwner && !isConfirmed) {
        setIsConfirming(true);
        return;
      }

      const { id } = await userRequest<{ id: string }>('DELETE', `/views/${viewId}`);
      const { status } = await pollOperation(id, { intervalMs: OWNER_POLL_INTERVAL_MS });
      if (status !== 'COMPLETED') throw new Error('The ladder could not be left');

      showInfo(`You left ${name}`);
      if (isLastOwner) goToOwnLadders();
      else await queryClient.invalidateQueries({ queryKey: detailKey });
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
