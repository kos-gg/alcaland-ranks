import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';
import { serviceGet, userRequest, userRequestVoid } from '@/shared/api/httpClient.ts';
import { poll } from '@/shared/utils/poll.ts';
import {
  GetViewsResponse,
  OperationResult,
  SimpleView,
  ViewDataResponse,
  ViewResponse,
} from '@/features/views/api/view-types.ts';
import { View } from '@/features/views/model/view.ts';
import { GameSlug, gameQuery } from '@/shared/game/game.ts';

export const VIEWS_PAGE_SIZE = 10;

export const viewKeys = {
  ownList: () => ['views', 'own'] as const,
  ownListOf: (game: GameSlug) => ['views', 'own', game] as const,
  ownListPage: (game: GameSlug, page: number) => ['views', 'own', game, page] as const,
  followed: () => ['views', 'followed'] as const,
  followedOf: (game: GameSlug) => ['views', 'followed', game] as const,
  detail: (viewId: string) => ['view', viewId] as const,
  data: (viewId: string) => ['viewData', viewId] as const,
  cachedData: (viewId: string) => ['viewCachedData', viewId] as const,
};

export interface ViewsPage {
  views: View[];
  totalCount: number | null;
}

const viewsPath = (game: GameSlug, page: number) => {
  const params = new URLSearchParams({ game: gameQuery(game) });
  params.set('page', String(page));
  params.set('limit', String(VIEWS_PAGE_SIZE));
  params.set('include', 'metadata');
  return `/views?${params}`;
};

const toViewsPage = (res: GetViewsResponse): ViewsPage => ({
  views: res.records.map((v) => ({ operationId: null, simpleView: v, status: 'synced' })),
  totalCount: res.metadata?.totalCount ?? null,
});

export const fetchOwnViews = async (game: GameSlug, page: number): Promise<ViewsPage> =>
  toViewsPage(await userRequest<GetViewsResponse>('GET', viewsPath(game, page)));

/** Every ladder the user follows in a game: the backend allows so few that they need no pages. */
export const fetchFollowedViews = async (game: GameSlug): Promise<SimpleView[]> => {
  const params = new URLSearchParams({ followed: 'true', game: gameQuery(game) });
  return (await userRequest<GetViewsResponse>('GET', `/views?${params}`)).records;
};

export const followView = (viewId: string): Promise<void> =>
  userRequestVoid('PUT', `/views/${viewId}/follow`);

/** A ladder that is no longer followed, or no longer exists, counts as unfollowed. */
export const unfollowView = async (viewId: string): Promise<void> => {
  try {
    await userRequestVoid('DELETE', `/views/${viewId}/follow`);
  } catch (err) {
    if (err instanceof ApiError && err.code === 'VIEW_NOT_FOLLOWED') return;
    throw err;
  }
};

export const fetchView = (viewId: string): Promise<ViewResponse> =>
  userRequest<ViewResponse>('GET', `/views/${viewId}`);

/**
 * Who owns a ladder now, rather than when the page was loaded: before leaving a guild ladder,
 * which deletes it when the user is its last owner. It fails with 403 when the user is no
 * longer one of them.
 */
export const fetchCurrentOwners = async (
  queryClient: QueryClient,
  viewId: string,
): Promise<string[]> =>
  (
    await queryClient.fetchQuery({
      queryKey: viewKeys.detail(viewId),
      queryFn: () => fetchView(viewId),
      staleTime: 0,
    })
  ).owners;

/** Drops a ladder that was deleted from the cache, so going back to it asks the backend again. */
export const forgetView = (queryClient: QueryClient, viewId: string): void => {
  queryClient.removeQueries({ queryKey: viewKeys.detail(viewId) });
  queryClient.removeQueries({ queryKey: viewKeys.data(viewId) });
  queryClient.removeQueries({ queryKey: viewKeys.cachedData(viewId) });
};

export const fetchViewData = <T>(viewId: string): Promise<ViewDataResponse<T>> =>
  serviceGet<ViewDataResponse<T>>(`/views/${viewId}/data`);

export const fetchCachedViewData = <T>(viewId: string): Promise<ViewDataResponse<T>> =>
  serviceGet<ViewDataResponse<T>>(`/views/${viewId}/cached-data`);

const fetchOperation = (operationId: string, signal?: AbortSignal): Promise<OperationResult> =>
  serviceGet<OperationResult>(`/operations/${operationId}`, signal);

/** A connection cut or a server error says nothing of the operation: it counts as still pending. */
const fetchOperationIfReachable = async (
  operationId: string,
  signal?: AbortSignal,
): Promise<OperationResult> => {
  try {
    return await fetchOperation(operationId, signal);
  } catch (err) {
    const isRefused = err instanceof ApiError && err.statusCode < 500;
    if (signal?.aborted || isRefused) throw err;
    return { id: operationId, status: 'PENDING' };
  }
};

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 30;

/** Joining and leaving a guild ladder are quick: nothing has to be synced. */
export const OWNER_POLL_INTERVAL_MS = 1000;

export type PolledOperation = OperationResult & { timedOut?: true };

interface PollOperationOptions {
  intervalMs?: number;
  maxAttempts?: number;
  signal?: AbortSignal;
}

export async function pollOperation(
  operationId: string,
  {
    intervalMs = POLL_INTERVAL_MS,
    maxAttempts = MAX_POLL_ATTEMPTS,
    signal,
  }: PollOperationOptions = {},
): Promise<PolledOperation> {
  return (
    (await poll(
      (sig) => fetchOperationIfReachable(operationId, sig),
      (op) => op.status !== 'PENDING',
      intervalMs,
      maxAttempts,
      signal,
    )) ?? { id: operationId, status: 'FAILED', timedOut: true }
  );
}

/**
 * Waits until the user is an owner of the guild ladder they are joining. It is "deleted" when
 * its last owner left in the meantime.
 */
export async function waitUntilJoined(
  operationId: string,
): Promise<'joined' | 'deleted' | 'timedOut'> {
  const { status, timedOut } = await pollOperation(operationId, {
    intervalMs: OWNER_POLL_INTERVAL_MS,
  });
  if (timedOut) return 'timedOut';
  return status === 'COMPLETED' ? 'joined' : 'deleted';
}
