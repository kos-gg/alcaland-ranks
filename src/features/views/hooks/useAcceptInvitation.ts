import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hasErrorCode } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { acceptLadderInvitation } from '@/features/views/api/viewApi.ts';
import { viewKeys, waitUntilJoined } from '@/features/views/api/viewQueries.ts';
import { useGoToOwnLadders } from './useGoToOwnLadders.ts';

/**
 * Makes the user one more owner of the ladder they were invited to. An invitation works once, so
 * it leaves the link however it ends, unless the user has to make room for the ladder first.
 */
export function useAcceptInvitation(viewId: string, dropToken: () => void) {
  const goToOwnLadders = useGoToOwnLadders();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();

  const refreshOwnership = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() }),
      queryClient.invalidateQueries({ queryKey: viewKeys.followed() }),
      queryClient.invalidateQueries({ queryKey: viewKeys.detail(viewId) }),
    ]);

  const { mutate, isPending } = useMutation({
    mutationFn: async ({ name, token }: { name: string; token: string }) => {
      const outcome = await waitUntilJoined(await acceptLadderInvitation(viewId, token));
      dropToken();
      if (outcome === 'joined') {
        showInfo(`You're now an owner of ${name}`);
        await refreshOwnership();
      } else if (outcome === 'timedOut') {
        showError('Accepting is taking longer than expected. Check your ladders in a while.');
      } else {
        showError('That ladder no longer exists.');
        goToOwnLadders();
      }
    },
    onError: (err) => {
      if (hasErrorCode(err, 'TOO_MANY_VIEWS')) {
        showError("You've reached the maximum number of ladders. Delete or leave one first.");
        return;
      }
      dropToken();
      // They accepted it somewhere else, such as another tab.
      if (hasErrorCode(err, 'ALREADY_VIEW_OWNER')) return refreshOwnership();
      showError(
        hasErrorCode(err, 'INVITATION_NOT_VALID')
          ? 'This invitation has expired or was already used. Ask for a new one.'
          : 'Failed to accept the invitation — please try again',
      );
    },
  });

  return {
    accept: (name: string, token: string) => mutate({ name, token }),
    isAccepting: isPending,
  };
}
