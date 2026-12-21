import { useQuery } from '@tanstack/react-query';
import { fetchCachedViewData, fetchViewData, viewKeys } from '@/features/views/api/viewQueries.ts';
import { isViewId } from '@/features/views/utils.ts';
import { useLadderInOtherGame } from '@/features/views/hooks/useLadderInOtherGame.ts';

/** A ladder's rows and its previous snapshot (`cached-data`), whatever the game's row is. */
export function useLadderData<T>(viewId: string | undefined) {
  const isValid = isViewId(viewId);
  const safeViewId = viewId ?? '';

  const {
    data: ladderData,
    isLoading,
    error,
  } = useQuery({
    queryKey: viewKeys.data(safeViewId),
    queryFn: () => fetchViewData<T>(safeViewId),
    enabled: isValid,
    retryOnMount: false,
  });

  const { data: cachedLadderData } = useQuery({
    queryKey: viewKeys.cachedData(safeViewId),
    queryFn: () => fetchCachedViewData<T>(safeViewId),
    enabled: isValid,
    staleTime: Infinity,
    retryOnMount: false,
  });

  const isInOtherGame = useLadderInOtherGame(viewId, ladderData?.viewName ?? '', ladderData?.game);
  const data = isInOtherGame ? undefined : ladderData;
  const cachedData = isInOtherGame ? undefined : cachedLadderData;

  return {
    isValid,
    isLoading,
    error,
    isInOtherGame,
    viewName: data?.viewName ?? '',
    group: data?.group,
    extraArguments: data?.extraArguments,
    rows: data?.data ?? [],
    cachedRows: cachedData?.data ?? [],
  };
}
