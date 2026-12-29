import { useQuery } from '@tanstack/react-query';
import {
  fetchFollowedViewsInAllGames,
  fetchViewsInAllGames,
  viewKeys,
} from '@/features/views/api/viewQueries.ts';
import { countLadders } from './model/ladder-counts.ts';

export const useLadderCounts = (username: string) => {
  const own = useQuery({
    queryKey: viewKeys.ownInAllGames(),
    queryFn: fetchViewsInAllGames,
    staleTime: 0,
  });
  const followed = useQuery({
    queryKey: viewKeys.followedInAllGames(),
    queryFn: fetchFollowedViewsInAllGames,
    staleTime: 0,
  });

  return {
    counts: own.data && followed.data && countLadders(own.data, followed.data, username),
    hasFailed: own.isError || followed.isError,
  };
};
