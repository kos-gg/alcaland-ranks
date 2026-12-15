import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hasErrorCode } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { createLadder, toGuildLadder } from '@/features/views/api/viewApi.ts';
import { pollOperation, viewKeys } from '@/features/views/api/viewQueries.ts';
import { TOO_MANY_LADDERS_MESSAGE, useBecomeOwner } from './useBecomeOwner.ts';
import { useGoToOwnLadders } from './useGoToOwnLadders.ts';

const CREATE_POLL_INTERVAL_MS = 5000;

/**
 * Makes the user one more owner of the guild ladder they have open. When it has been deleted
 * they are taken to their list, where the backend may be creating a new one for the guild.
 */
export function useJoinLadder(viewId: string) {
  const goToOwnLadders = useGoToOwnLadders();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const { waitUntilOwner, refreshOwnership } = useBecomeOwner(viewId);

  const refreshOwnLadders = () => queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });

  const { mutate, isPending } = useMutation({
    mutationFn: async ({ group, name }: { group: ViewGroup; name: string }) => {
      const { view, isJoining } = await createLadder(toGuildLadder(group, name));

      if (!isJoining) {
        showInfo(`That ladder was deleted. Creating a new one for ${name}...`);
        goToOwnLadders();
        // Not awaited: it takes a while, and the list shows the ladder when it is ready.
        pollOperation(view.operationId!, { intervalMs: CREATE_POLL_INTERVAL_MS })
          .then(({ status, timedOut }) => {
            if (status === 'FAILED' && !timedOut) showError(`Failed to create ${name}`);
          })
          .catch(() => {})
          .finally(refreshOwnLadders);
        return;
      }

      await waitUntilOwner(view.operationId!, `You joined ${name}`);
    },
    onError: (err) => {
      // They joined it somewhere else, such as another tab.
      if (hasErrorCode(err, 'ALREADY_VIEW_OWNER')) return refreshOwnership();
      showError(
        hasErrorCode(err, 'TOO_MANY_VIEWS')
          ? TOO_MANY_LADDERS_MESSAGE
          : 'Failed to join ladder — please try again',
      );
    },
  });

  return {
    join: (group: ViewGroup, name: string) => mutate({ group, name }),
    isJoining: isPending,
  };
}
