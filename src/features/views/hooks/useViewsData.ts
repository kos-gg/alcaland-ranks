import { useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts';
import { creationEnded, creationStarted, selectCreatingViews } from '@/app/creatingViewsSlice.ts';
import { syncEnded } from '@/app/syncingViewsSlice.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { userRequest } from '@/shared/api/httpClient.ts';
import { isShared, View } from '@/features/views/model/view.ts';
import { Pagination } from '@/features/views/components/shared/pager.tsx';
import { GameSlug, gameSlugOf } from '@/shared/game/game.ts';
import {
  viewKeys,
  fetchOwnViews,
  forgetView,
  pollOperation,
  ViewsPage,
  VIEWS_PAGE_SIZE,
} from '@/features/views/api/viewQueries.ts';

function usePagedViews(
  keyForPage: (page: number) => readonly unknown[],
  fetchPage: (page: number) => Promise<ViewsPage>,
  enabled: boolean,
) {
  const [requestedPage, setRequestedPage] = useState(1);

  const { data: queryData, isLoading } = useQuery({
    queryKey: keyForPage(requestedPage),
    queryFn: () => fetchPage(requestedPage),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const data = enabled ? queryData : undefined;

  const knownTotal = data?.totalCount ?? null;
  const loadedCount = data?.views.length ?? 0;

  // We ask for include=metadata, so totalCount should always come back. When it does not,
  // fall back to what the current page proves: assume one more page whenever it came back
  // full, so later rows stay reachable instead of vanishing along with the pager.
  const pageCount =
    knownTotal !== null
      ? Math.max(1, Math.ceil(knownTotal / VIEWS_PAGE_SIZE))
      : requestedPage + (loadedCount === VIEWS_PAGE_SIZE ? 1 : 0);

  // Corrected during render rather than in an effect, so the out-of-range page is never
  // committed to the screen. Self-limiting: the next render has requestedPage === pageCount.
  if (requestedPage > pageCount) setRequestedPage(pageCount);

  const page = Math.min(requestedPage, pageCount);
  const startIndex = (page - 1) * VIEWS_PAGE_SIZE;

  const pagination: Pagination = {
    page,
    pageCount,
    startIndex,
    count: loadedCount,
    total: knownTotal ?? startIndex + loadedCount,
    goFirst: () => setRequestedPage(1),
    goPrev: () => setRequestedPage((p) => Math.max(1, Math.min(p, pageCount) - 1)),
    goNext: () => setRequestedPage((p) => Math.min(pageCount, Math.min(p, pageCount) + 1)),
    goLast: () => setRequestedPage(pageCount),
  };

  return { views: data?.views ?? [], isLoading, pagination };
}

export function useViewsData(isAuthenticated: boolean, game: GameSlug) {
  const queryClient = useQueryClient();
  const { showError } = useToast();
  const dispatch = useAppDispatch();
  const creatingViews = useAppSelector(selectCreatingViews);
  const [deletingViewId, setDeletingViewId] = useState<string | null>(null);

  const sessionAbortController = useRef(new AbortController());
  useEffect(() => {
    if (isAuthenticated) return;
    sessionAbortController.current.abort();
    sessionAbortController.current = new AbortController();
  }, [isAuthenticated]);

  const {
    views: serverOwnViews,
    isLoading: isLoadingOwn,
    pagination: ownPagination,
  } = usePagedViews(
    (page) => viewKeys.ownListPage(game, page),
    (page) => fetchOwnViews(game, page),
    isAuthenticated,
  );

  const ownViews = useMemo(() => {
    const serverIds = new Set(serverOwnViews.map((v) => v.simpleView.id));
    const creating = creatingViews.filter((v) => gameSlugOf(v.simpleView.game) === game);
    const incompleteIds = new Set(
      creating.filter((v) => v.status === 'incomplete').map((v) => v.simpleView.id),
    );
    const listed = serverOwnViews.map((v) =>
      incompleteIds.has(v.simpleView.id) ? { ...v, status: 'incomplete' as const } : v,
    );
    const notListed = creating
      .filter((v) => !serverIds.has(v.simpleView.id))
      .map((v) => ({ ...v, status: 'pending' as const }));
    const all = [...listed, ...notListed];
    return deletingViewId
      ? all.map((v) =>
          v.simpleView.id === deletingViewId ? { ...v, status: 'deleting' as const } : v,
        )
      : all;
  }, [serverOwnViews, creatingViews, deletingViewId, game]);

  /** Deletes a ladder. One with other owners, or a guild's, only takes the user out. */
  const deleteView = async (viewId: string) => {
    const view = ownViews.find((v) => v.simpleView.id === viewId);
    const onlyLeaves = !!view && isShared(view.simpleView);
    const { signal } = sessionAbortController.current;
    setDeletingViewId(viewId);
    try {
      const { id: operationId } = await userRequest<{ id: string }>('DELETE', `/views/${viewId}`);
      const { status } = await pollOperation(operationId, { signal });
      if (status !== 'COMPLETED') throw new Error('The ladder could not be deleted');
      forgetView(queryClient, viewId);
      dispatch(creationEnded(viewId));
      if (!onlyLeaves) dispatch(syncEnded(viewId));
    } catch {
      if (!signal.aborted)
        showError(`Failed to ${onlyLeaves ? 'leave' : 'delete'} ladder — please try again`);
    } finally {
      setDeletingViewId(null);
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
    }
  };

  return {
    ownViews,
    isLoadingOwn,
    ownPagination,
    createView: (view: View) => {
      dispatch(creationStarted(view));
    },
    deleteView,
    deletingViewId,
  };
}
