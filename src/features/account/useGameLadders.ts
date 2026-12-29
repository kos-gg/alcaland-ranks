import { useQuery } from '@tanstack/react-query';
import {
  fetchFollowedViewsInAllGames,
  fetchViewsInAllGames,
  viewKeys,
} from '@/features/views/api/viewQueries.ts';
import { groupByGame } from './model/game-ladders.ts';

export const useGameLadders = (username: string) => {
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
    games: own.data && followed.data && groupByGame(own.data, followed.data, username),
    hasFailed: own.isError || followed.isError,
  };
};
