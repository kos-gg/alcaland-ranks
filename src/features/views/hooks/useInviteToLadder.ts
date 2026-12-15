import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { useGame } from '@/shared/game/game.ts';
import { invitationUrl, inviteToLadder } from '@/features/views/api/viewApi.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';

const hasCode = (err: unknown, code: string) => err instanceof ApiError && err.code === code;

/** Asks for a new invitation link to a ladder of the user's each time. */
export function useInviteToLadder(viewId: string) {
  const game = useGame();
  const queryClient = useQueryClient();
  const { showError } = useToast();
  const [url, setUrl] = useState<string | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: () => inviteToLadder(viewId),
    onSuccess: ({ token }) => setUrl(invitationUrl(game, viewId, token)),
    onError: (err) => {
      if (hasCode(err, 'VIEW_NOT_PUBLISHED')) {
        showError('Publish the ladder to invite someone.');
        return;
      }
      showError('Failed to create the invitation — please try again');
      // They may no longer be one of its owners.
      queryClient.invalidateQueries({ queryKey: viewKeys.detail(viewId) });
    },
  });

  return {
    invite: () => mutate(),
    isInviting: isPending,
    /** The link to hand over, while its dialog is open. */
    url,
    close: () => setUrl(null),
  };
}
