import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { useGame } from '@/shared/game/game.ts';
import { createLadder, NewLadder } from '@/features/views/api/viewApi.ts';
import { pollOperation, viewKeys, ViewsPage } from '@/features/views/api/viewQueries.ts';
import { View } from '@/features/views/model/view.ts';
import { formatLimitError } from '@/features/views/utils.ts';
import { formatGuildName } from '@/games/wow/model/guild-name.ts';

const JOIN_POLL_INTERVAL_MS = 1000;

const alreadyOwnedViewId = (err: unknown): string | null =>
  err instanceof ApiError && err.code === 'ALREADY_VIEW_OWNER' ? (err.detail ?? null) : null;

interface SubmitLadderOptions {
  onClose: () => void;
  onCreateView: (view: View) => void;
  /** The ladder the guild is known to have. */
  trackedViewId: string | null;
  /** Looks again for the ladder that follows the guild, when joining it failed. */
  recheckGuild: () => Promise<unknown>;
}

/**
 * Sends the form of a new ladder. A guild has one ladder, shared by its owners: when it already
 * exists the backend adds the user to it instead, and it opens as soon as they own it.
 */
export function useSubmitLadder({
  onClose,
  onCreateView,
  trackedViewId,
  recheckGuild,
}: SubmitLadderOptions) {
  const navigate = useNavigate();
  const game = useGame();
  const queryClient = useQueryClient();
  const { showInfo } = useToast();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The pages of the user's list loaded so far; the backend refuses a ladder of any other.
  const isAlreadyOwned =
    trackedViewId !== null &&
    queryClient
      .getQueriesData<ViewsPage>({ queryKey: viewKeys.ownListOf(game) })
      .some(([, page]) => page?.views.some((v) => v.simpleView.id === trackedViewId));

  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const openLadder = (viewId: string) => {
    // Closing the dialog while it joins means staying where the user is.
    if (!isOpen.current) return;
    onClose();
    navigate(`/${game}/${viewId}`);
  };

  const join = async ({ operationId, simpleView }: View) => {
    const { status, timedOut } = await pollOperation(operationId!, {
      intervalMs: JOIN_POLL_INTERVAL_MS,
    });
    queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
    if (status === 'COMPLETED') {
      showInfo(`You joined ${formatGuildName(simpleView.name)}`);
      openLadder(simpleView.id);
    } else if (timedOut) {
      setSubmitError('Joining is taking longer than expected. Please try again.');
    } else {
      // Its last owner left in the meantime, which deletes it.
      await recheckGuild();
      setSubmitError('That ladder no longer exists. You can create it again.');
    }
  };

  const submit = async (ladder: NewLadder) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const { view, isJoining } = await createLadder(ladder);
      if (isJoining) {
        await join(view);
      } else {
        onCreateView(view);
        onClose();
      }
    } catch (err) {
      const ownedViewId = alreadyOwnedViewId(err);
      if (ownedViewId) openLadder(ownedViewId);
      else {
        setSubmitError(
          formatLimitError(err, 'characters') ??
            `Failed to ${trackedViewId ? 'join' : 'create'} ladder. Please try again.`,
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const createLabel = isSubmitting ? 'Creating...' : 'Create';
  const joinLabel = isSubmitting ? 'Joining...' : 'Join';
  const sendLabel = trackedViewId ? joinLabel : createLabel;

  return {
    submit,
    submitError,
    clearSubmitError: () => setSubmitError(null),
    isSubmitting,
    isAlreadyOwned,
    submitLabel: isAlreadyOwned ? null : sendLabel,
  };
}
