import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { GameSlug } from '@/shared/game/game.ts';
import {
  fetchFollowedViews,
  followView,
  unfollowView,
  viewKeys,
} from '@/features/views/api/viewQueries.ts';
import { formatFollowError } from '@/features/views/utils.ts';

/** The ladders of other users that the signed-in one follows in a game. */
export function useFollowedViews(game: GameSlug) {
  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const { data, isLoading } = useQuery({
    queryKey: viewKeys.followedOf(game),
    queryFn: () => fetchFollowedViews(game),
    enabled: isAuthenticated,
    // Their owners can delete or unpublish them at any time.
    staleTime: 0,
    meta: { isBackground: true },
  });

  // Returned by the mutations, so they stay pending until the list shows the change.
  const refreshList = () => queryClient.invalidateQueries({ queryKey: viewKeys.followedOf(game) });

  const follow = useMutation({
    mutationFn: followView,
    onSuccess: () => showInfo('Added to your ladders'),
    onError: (err) => showError(formatFollowError(err)),
    onSettled: refreshList,
  });

  const unfollow = useMutation({
    mutationFn: unfollowView,
    onError: () => showError('Failed to unfollow ladder — please try again'),
    onSettled: refreshList,
  });

  return {
    /** Null until they are known. */
    followedViews: (isAuthenticated && data) || null,
    isLoading,
    follow: (viewId: string) => follow.mutate(viewId),
    unfollow: (viewId: string) => unfollow.mutate(viewId),
    isFollowing: follow.isPending,
    unfollowingId: unfollow.isPending ? unfollow.variables : null,
  };
}
