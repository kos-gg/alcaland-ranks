import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { useGame } from '@/shared/game/game.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { createLadder, toGuildLadder } from '@/features/views/api/viewApi.ts';
import { pollOperation, viewKeys, waitUntilJoined } from '@/features/views/api/viewQueries.ts';

const CREATE_POLL_INTERVAL_MS = 5000;

const hasCode = (err: unknown, code: string) => err instanceof ApiError && err.code === code;

/**
 * Makes the user one more owner of the guild ladder they have open. When it has been deleted
 * they are taken to their list, where the backend may be creating a new one for the guild.
 */
export function useJoinLadder(viewId: string) {
  const navigate = useNavigate();
  const game = useGame();
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();

  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const refreshOwnLadders = () => queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });

  const refreshOwnership = () =>
    Promise.all([
      refreshOwnLadders(),
      queryClient.invalidateQueries({ queryKey: viewKeys.detail(viewId) }),
    ]);

  const goToOwnLadders = () => {
    // Whoever has already left the ladder stays where they are.
    if (isOpen.current) navigate(`/${game}`);
  };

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

      const outcome = await waitUntilJoined(view.operationId!);
      if (outcome === 'joined') {
        showInfo(`You joined ${name}`);
        await refreshOwnership();
      } else if (outcome === 'timedOut') {
        showError('Joining is taking longer than expected. Please try again.');
      } else {
        showError('That ladder no longer exists.');
        goToOwnLadders();
      }
    },
    onError: (err) => {
      // They joined it somewhere else, such as another tab.
      if (hasCode(err, 'ALREADY_VIEW_OWNER')) return refreshOwnership();
      showError(
        hasCode(err, 'TOO_MANY_VIEWS')
          ? "You've reached the maximum number of ladders. Delete or leave one first."
          : 'Failed to join ladder — please try again',
      );
    },
  });

  return {
    join: (group: ViewGroup, name: string) => mutate({ group, name }),
    isJoining: isPending,
  };
}
