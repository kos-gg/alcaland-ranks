import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { viewKeys, waitUntilJoined } from '@/features/views/api/viewQueries.ts';
import { useGoToOwnLadders } from './useGoToOwnLadders.ts';

/** Why the backend refused to make the user one more owner of a ladder: they own too many. */
export const TOO_MANY_LADDERS_MESSAGE =
  "You've reached the maximum number of ladders. Delete or leave one first.";

/**
 * What joining a guild's ladder and accepting an invitation share: waiting until the user is one
 * more owner of the ladder, and saying how it went.
 */
export function useBecomeOwner(viewId: string) {
  const goToOwnLadders = useGoToOwnLadders();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();

  // Owning it also takes it out of the ladders the user follows.
  const refreshOwnership = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() }),
      queryClient.invalidateQueries({ queryKey: viewKeys.followed() }),
      queryClient.invalidateQueries({ queryKey: viewKeys.detail(viewId) }),
    ]);

  const waitUntilOwner = async (operationId: string, ownedMessage: string) => {
    const outcome = await waitUntilJoined(operationId);
    if (outcome === 'joined') {
      showInfo(ownedMessage);
      await refreshOwnership();
    } else if (outcome === 'timedOut') {
      showError('This is taking longer than expected. Check your ladders in a while.');
    } else {
      showError('That ladder no longer exists.');
      goToOwnLadders();
    }
  };

  return { waitUntilOwner, refreshOwnership };
}
