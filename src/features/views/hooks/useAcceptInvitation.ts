import { useMutation } from '@tanstack/react-query';
import { hasErrorCode } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { acceptLadderInvitation } from '@/features/views/api/viewApi.ts';
import { TOO_MANY_LADDERS_MESSAGE } from '@/features/views/utils.ts';
import { useBecomeOwner } from './useBecomeOwner.ts';

/**
 * Makes the user one more owner of the ladder they were invited to. An invitation works once, so
 * it leaves the link however it ends, unless the user has to make room for the ladder first.
 */
export function useAcceptInvitation(viewId: string, dropToken: () => void) {
  const { waitUntilOwner, refreshOwnership } = useBecomeOwner(viewId);
  const { showError } = useToast();

  const { mutate, isPending } = useMutation({
    mutationFn: async ({ name, token }: { name: string; token: string }) => {
      const operationId = await acceptLadderInvitation(viewId, token);
      dropToken();
      await waitUntilOwner(operationId, `You're now an owner of ${name}`);
    },
    onError: (err) => {
      if (hasErrorCode(err, 'TOO_MANY_VIEWS')) {
        showError(TOO_MANY_LADDERS_MESSAGE);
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
