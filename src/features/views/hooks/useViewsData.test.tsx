import React from 'react';
import { renderHook, act, waitFor, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearTokens } from '@/app/authSlice.ts';
import creatingViewsReducer, { selectCreatingViews } from '@/app/creatingViewsSlice.ts';
import deletingViewsReducer from '@/app/deletingViewsSlice.ts';
import syncingViewsReducer from '@/app/syncingViewsSlice.ts';
import { useAppSelector } from '@/app/hooks.ts';
import { CreatingView } from '@/features/views/components/views-page/creating-view.tsx';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { useViewsData } from './useViewsData.ts';
import { GameSlug } from '@/shared/game/game.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { View } from '@/features/views/model/view.ts';
import { SimpleView, UncheckedEntity } from '@/features/views/api/view-types.ts';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockServiceGet = vi.fn();
const mockUserRequest = vi.fn();
const mockPollOperation = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceGet: (...args: unknown[]) => mockServiceGet(...args),
  userRequest: (...args: unknown[]) => mockUserRequest(...args),
}));

vi.mock('@/features/views/api/viewQueries.ts', async () => {
  const actual = await vi.importActual<typeof import('@/features/views/api/viewQueries.ts')>(
    '@/features/views/api/viewQueries.ts',
  );
  return { ...actual, pollOperation: (...args: unknown[]) => mockPollOperation(...args) };
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeSimpleView = (id: string, name: string): SimpleView => ({
  id,
  name,
  owners: ['testuser'],
  published: true,
  entitiesIds: [],
  game: 'WOW',
  featured: false,
  extraArguments: null,
});

const makeView = (id: string, name: string, status: View['status'] = 'synced'): View => ({
  operationId: status === 'pending' ? id : null,
  simpleView: makeSimpleView(id, name),
  status,
});

const formatEntity = ({ name }: UncheckedEntity) => name;

/** What App does with the ladders being created, whatever page is open. */
const CreatingViews = () =>
  useAppSelector(selectCreatingViews).map((view) => (
    <CreatingView key={view.operationId} view={view} formatEntity={formatEntity} />
  ));

const makeWrapper = () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      creatingViews: creatingViewsReducer,
      deletingViews: deletingViewsReducer,
      syncingViews: syncingViewsReducer,
    },
  });
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity, gcTime: Infinity },
    },
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <CreatingViews />
          {children}
        </ToastProvider>
      </QueryClientProvider>
    </Provider>
  );

  return { wrapper, queryClient, store };
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useViewsData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockServiceGet.mockResolvedValue({ records: [], metadata: { totalCount: 0 } });
    mockUserRequest.mockResolvedValue({ records: [], metadata: { totalCount: 0 } });
    mockPollOperation.mockResolvedValue({ id: 'op-123', status: 'COMPLETED' });
  });

  describe('signing out with operations in flight', () => {
    const pollUntilAborted = (_operationId: string, { signal }: { signal?: AbortSignal } = {}) => {
      return new Promise((_, reject) =>
        signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))),
      );
    };

    const renderSignedIn = async () => {
      const { wrapper, store } = makeWrapper();
      const hook = renderHook(({ isAuthenticated }) => useViewsData(isAuthenticated, 'wow'), {
        wrapper,
        initialProps: { isAuthenticated: true },
      });
      await waitFor(() => expect(hook.result.current.isLoadingOwn).toBe(false));
      return { ...hook, store };
    };

    it('stops polling a ladder being created, without reporting anything', async () => {
      mockPollOperation.mockImplementation(pollUntilAborted);
      const { result, store } = await renderSignedIn();
      act(() => result.current.createView(makeView('op-123', 'Pending View', 'pending')));
      const signal = mockPollOperation.mock.calls[0][1].signal as AbortSignal;

      await act(async () => store.dispatch(clearTokens()));

      expect(signal.aborted).toBe(true);
      expect(screen.queryByText(/Pending View/)).not.toBeInTheDocument();
    });

    it('stops the background sync of a guild ladder, without a toast', async () => {
      mockPollOperation
        .mockResolvedValueOnce({ id: 'op-123', status: 'PENDING', timedOut: true })
        .mockImplementation(pollUntilAborted);
      const { result, store } = await renderSignedIn();
      const guildView = makeView('op-123', 'Guild Ladder', 'pending');
      guildView.simpleView.extraArguments = { type: 'wow', isGuild: true };
      act(() => result.current.createView(guildView));
      await waitFor(() => expect(mockPollOperation).toHaveBeenCalledTimes(2));
      const signal = mockPollOperation.mock.calls[1][1].signal as AbortSignal;

      await act(async () => store.dispatch(clearTokens()));

      expect(signal.aborted).toBe(true);
      expect(screen.queryByText(/Guild Ladder/)).not.toBeInTheDocument();
    });

    it('forgets a delete, without the failure toast', async () => {
      let endOperation!: (result: { id: string; status: string }) => void;
      mockUserRequest.mockImplementation((method: string) =>
        Promise.resolve(
          method === 'DELETE' ? { id: 'del-op' } : { records: [makeSimpleView('v1', 'My View')] },
        ),
      );
      mockPollOperation.mockReturnValue(new Promise((r) => (endOperation = r)));
      const { result, rerender, store } = await renderSignedIn();
      act(() => {
        result.current.deleteView('v1');
      });
      await waitFor(() => expect(mockPollOperation).toHaveBeenCalled());

      await act(async () => store.dispatch(clearTokens()));
      rerender({ isAuthenticated: false });
      await act(async () => endOperation({ id: 'del-op', status: 'FAILED' }));

      expect(screen.queryByText(/Failed to delete/)).not.toBeInTheDocument();
    });
  });

  it('says the user could not leave when it was the ladder of a guild', async () => {
    const guildView = {
      ...makeSimpleView('v1', 'Method'),
      extraArguments: { type: 'wow', isGuild: true },
    };
    mockUserRequest.mockImplementation((method: string) =>
      method === 'DELETE'
        ? Promise.reject(new Error('500'))
        : Promise.resolve({ records: [guildView], metadata: { totalCount: 1 } }),
    );
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
    await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

    await act(() => result.current.deleteView('v1'));

    expect(screen.getByText(/Failed to leave Method/)).toBeInTheDocument();
  });

  describe('own views', () => {
    it('drops a ladder still being created when the user signs out, and does not bring it back', async () => {
      mockPollOperation.mockReturnValue(new Promise(() => {}));
      const { wrapper, queryClient, store } = makeWrapper();
      const { result, rerender } = renderHook(
        ({ isAuthenticated }) => useViewsData(isAuthenticated, 'wow'),
        { wrapper, initialProps: { isAuthenticated: true } },
      );
      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));
      act(() => result.current.createView(makeView('op-123', 'Pending View', 'pending')));
      expect(result.current.ownViews).toHaveLength(1);

      rerender({ isAuthenticated: false });
      act(() => {
        store.dispatch(clearTokens());
      });
      act(() => queryClient.removeQueries({ queryKey: viewKeys.ownList() }));
      expect(result.current.ownViews).toEqual([]);

      rerender({ isAuthenticated: true });
      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));
      expect(result.current.ownViews).toEqual([]);
    });

    it('drops the own views when the user signs out', async () => {
      mockUserRequest.mockResolvedValue({
        records: [makeSimpleView('v1', 'My View')],
        metadata: { totalCount: 1 },
      });
      const { wrapper, queryClient } = makeWrapper();
      const { result, rerender } = renderHook(
        ({ isAuthenticated }) => useViewsData(isAuthenticated, 'wow'),
        { wrapper, initialProps: { isAuthenticated: true } },
      );
      await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

      rerender({ isAuthenticated: false });
      act(() => queryClient.removeQueries({ queryKey: viewKeys.ownList() }));

      expect(result.current.ownViews).toEqual([]);
      expect(result.current.ownPagination.total).toBe(0);
    });

    it('fetches no views at all when not authenticated', async () => {
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(false, 'wow'), { wrapper });
      expect(result.current.isLoadingOwn).toBe(false);
      expect(result.current.ownViews).toEqual([]);
      expect(mockUserRequest).not.toHaveBeenCalled();
      expect(mockServiceGet).not.toHaveBeenCalled();
    });

    it('fetches and returns the own views when authenticated', async () => {
      mockUserRequest.mockResolvedValue({
        records: [makeSimpleView('v1', 'My View')],
        metadata: { totalCount: 1 },
      });
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await waitFor(() => expect(result.current.ownViews).toHaveLength(1));
      expect(result.current.ownViews[0].simpleView.id).toBe('v1');
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow&page=1&limit=10&include=metadata',
      );
    });
  });

  it('asks the backend for the game by its own name, not the URL slug', async () => {
    const { wrapper } = makeWrapper();
    renderHook(() => useViewsData(true, 'wow-forever'), { wrapper });

    await waitFor(() =>
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow_forever&page=1&limit=10&include=metadata',
      ),
    );
  });

  describe('createView', () => {
    it('adds the pending view to the list immediately', async () => {
      mockPollOperation.mockReturnValue(new Promise(() => {}));
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      const pending = makeView('op-123', 'New View', 'pending');
      act(() => result.current.createView(pending));

      await waitFor(() => expect(result.current.ownViews).toContainEqual(pending));
    });

    it('promotes the pending view to synced when the operation completes', async () => {
      mockPollOperation.mockResolvedValue({ id: 'op-123', status: 'COMPLETED' });
      mockUserRequest
        .mockResolvedValueOnce({ records: [], metadata: { totalCount: 0 } })
        .mockResolvedValue({
          records: [makeSimpleView('op-123', 'New View')],
          metadata: { totalCount: 1 },
        });

      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      const pending = makeView('op-123', 'New View', 'pending');
      act(() => result.current.createView(pending));

      await waitFor(() =>
        expect(result.current.ownViews).toEqual([makeView('op-123', 'New View')]),
      );
    });

    it('names the characters the ladder was left without', async () => {
      mockPollOperation.mockResolvedValue({
        id: 'op-123',
        status: 'COMPLETED',
        uncheckedEntities: [{ name: 'Arthas' }, { name: 'Jaina' }],
      });
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      act(() => result.current.createView(makeView('op-123', 'New View', 'pending')));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "Arthas, Jaina couldn't be added to New View. Try again from Edit.",
      );
    });

    it('removes the pending view and says so when the operation fails', async () => {
      mockPollOperation.mockResolvedValue({ id: 'op-123', status: 'FAILED' });
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      const pending = makeView('op-123', 'New View', 'pending');
      act(() => result.current.createView(pending));

      await waitFor(() => {
        expect(result.current.ownViews.find((v) => v.operationId === 'op-123')).toBeUndefined();
        expect(screen.getByRole('alert')).toHaveTextContent('Failed to create New View');
      });
    });

    it('waits up to a minute for a ladder of characters', async () => {
      mockPollOperation
        .mockResolvedValueOnce({ id: 'op-123', status: 'FAILED', timedOut: true })
        .mockReturnValue(new Promise(() => {}));
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      act(() => result.current.createView(makeView('op-123', 'New View', 'pending')));

      await waitFor(() =>
        expect(mockPollOperation).toHaveBeenLastCalledWith('op-123', {
          intervalMs: 2000,
          maxAttempts: 15,
          signal: expect.any(AbortSignal),
        }),
      );
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      // The backend doesn't list it yet, so it can't be opened.
      expect(result.current.ownViews).toEqual([makeView('op-123', 'New View', 'pending')]);
    });

    it.each([
      ['no answer comes in time', () => Promise.resolve({ status: 'FAILED', timedOut: true })],
      ['the backend refuses to answer', () => Promise.reject(new ApiError(404))],
    ])('asks the user to check their list when %s', async (_, answer) => {
      mockPollOperation.mockImplementation(answer);
      const { wrapper, queryClient } = makeWrapper();
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      act(() => result.current.createView(makeView('op-123', 'New View', 'pending')));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "We couldn't confirm that New View was created. Check your list in a few minutes.",
      );
      expect(result.current.ownViews).toEqual([]);
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: viewKeys.ownList(),
        refetchType: 'all',
      });
    });

    describe('guild ladder', () => {
      const makeGuildView = (): View => ({
        operationId: 'op-123',
        simpleView: {
          ...makeSimpleView('view-1', 'Guild Ladder'),
          extraArguments: { type: 'wow', isGuild: true },
        },
        status: 'pending',
      });

      const timedOut = { id: 'op-123', status: 'FAILED', timedOut: true };

      const HUNDRED_MEMBERS = Array.from({ length: 100 }, (_, i) => i);

      const createTimedOutGuild = async (backgroundResult: Promise<unknown>) => {
        mockPollOperation.mockResolvedValueOnce(timedOut).mockReturnValueOnce(backgroundResult);
        mockUserRequest.mockResolvedValue({
          records: [{ ...makeSimpleView('view-1', 'Guild Ladder'), entitiesIds: HUNDRED_MEMBERS }],
          metadata: { totalCount: 1 },
        });
        const { wrapper } = makeWrapper();
        const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
        await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));
        act(() => result.current.createView(makeGuildView()));
        return result;
      };

      it('marks the ladder incomplete and waits as long as its members need', async () => {
        const result = await createTimedOutGuild(new Promise(() => {}));

        await waitFor(() =>
          expect(result.current.ownViews).toContainEqual(
            expect.objectContaining({ status: 'incomplete' }),
          ),
        );
        expect(mockPollOperation).toHaveBeenLastCalledWith('op-123', {
          intervalMs: 5000,
          maxAttempts: 30,
          signal: expect.any(AbortSignal),
        });
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      });

      it('clears the mark and announces the ladder once the background sync completes', async () => {
        const result = await createTimedOutGuild(
          Promise.resolve({ id: 'op-123', status: 'COMPLETED' }),
        );

        expect(await screen.findByRole('status')).toHaveTextContent('Guild Ladder is ready');
        expect(result.current.ownViews[0].status).toBe('synced');
      });

      it('is gone from the list when deleted before its sync completes', async () => {
        const result = await createTimedOutGuild(new Promise(() => {}));
        await waitFor(() => expect(result.current.ownViews[0].status).toBe('incomplete'));
        mockUserRequest.mockImplementation((method: string) =>
          Promise.resolve(method === 'DELETE' ? { id: 'del-op' } : { records: [] }),
        );
        mockPollOperation.mockResolvedValue({ id: 'del-op', status: 'COMPLETED' });

        await act(() => result.current.deleteView('view-1'));

        await waitFor(() => expect(result.current.ownViews).toEqual([]));
      });

      it('says it could not be created when the operation fails for another reason', async () => {
        mockPollOperation.mockResolvedValue({ id: 'op-123', status: 'FAILED' });
        const { wrapper } = makeWrapper();
        const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

        await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

        act(() => result.current.createView(makeGuildView()));

        expect(await screen.findByRole('alert')).toHaveTextContent('Failed to create Guild Ladder');
      });
    });

    it("shows a ladder being created only in its game's list", async () => {
      mockPollOperation.mockReturnValue(new Promise(() => {}));
      const { wrapper } = makeWrapper();
      const { result, rerender } = renderHook(
        ({ game }: { game: GameSlug }) => useViewsData(true, game),
        { wrapper, initialProps: { game: 'wow' } as { game: GameSlug } },
      );
      const pending = makeView('op-123', 'New View', 'pending');
      act(() => result.current.createView(pending));

      rerender({ game: 'lol' });
      expect(result.current.ownViews).toEqual([]);

      rerender({ game: 'wow' });
      expect(result.current.ownViews).toEqual([pending]);
    });

    it('keeps pending views in the list when a server refetch does not yet include them', async () => {
      mockPollOperation.mockReturnValue(new Promise(() => {}));
      mockUserRequest.mockResolvedValue({ records: [] });

      const { wrapper, queryClient } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await waitFor(() => expect(result.current.isLoadingOwn).toBe(false));

      const pending = makeView('op-123', 'Pending View', 'pending');
      act(() => result.current.createView(pending));

      await waitFor(() =>
        expect(result.current.ownViews).toContainEqual(
          expect.objectContaining({ status: 'pending' }),
        ),
      );

      await act(async () => {
        await queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
      });

      await waitFor(() =>
        expect(result.current.ownViews).toContainEqual(
          expect.objectContaining({ status: 'pending' }),
        ),
      );
    });
  });

  describe('deleteView', () => {
    it('marks the view as deleting in ownViews while the operation is in flight', async () => {
      mockUserRequest.mockImplementation((method: string) => {
        if (method === 'DELETE') return new Promise(() => {});
        return Promise.resolve({ records: [makeSimpleView('v1', 'My View')] });
      });
      const { wrapper, queryClient } = makeWrapper();
      queryClient.setQueryData<View[]>(viewKeys.ownList(), [makeView('v1', 'My View')]);

      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

      act(() => {
        result.current.deleteView('v1');
      });

      expect(result.current.ownViews).toHaveLength(1);
      expect(result.current.ownViews[0].status).toBe('deleting');
    });

    it('is still deleting when the user leaves the list and returns, until it is gone', async () => {
      let views = [makeSimpleView('v1', 'My View'), makeSimpleView('v2', 'Other View')];
      let endOperation!: (result: { id: string; status: string }) => void;
      mockUserRequest.mockImplementation((method: string) =>
        Promise.resolve(method === 'DELETE' ? { id: 'del-op' } : { records: views }),
      );
      mockPollOperation.mockReturnValue(new Promise((r) => (endOperation = r)));
      const { wrapper } = makeWrapper();
      const first = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(first.result.current.ownViews).toHaveLength(2));
      await act(async () => {
        first.result.current.deleteView('v1');
      });
      first.unmount();

      const statuses: string[][] = [];
      const { result } = renderHook(
        () => {
          const data = useViewsData(true, 'wow');
          statuses.push(data.ownViews.map((v) => `${v.simpleView.name}: ${v.status}`));
          return data;
        },
        { wrapper },
      );
      expect(result.current.isDeleting).toBe(true);

      views = [views[1]];
      await act(async () => endOperation({ id: 'del-op', status: 'COMPLETED' }));

      await waitFor(() => expect(result.current.ownViews).toHaveLength(1));
      expect(result.current.isDeleting).toBe(false);
      // It never looks like any other ladder on its way out.
      expect(statuses.flat()).not.toContain('My View: synced');
    });

    it('says so when the backend accepts the delete but does not complete it', async () => {
      mockUserRequest.mockImplementation((method: string) =>
        Promise.resolve(
          method === 'DELETE' ? { id: 'del-op' } : { records: [makeSimpleView('v1', 'My View')] },
        ),
      );
      mockPollOperation.mockResolvedValue({ id: 'del-op', status: 'FAILED' });
      const { wrapper } = makeWrapper();
      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
      await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

      await act(() => result.current.deleteView('v1'));

      expect(screen.getByRole('alert')).toHaveTextContent('Failed to delete My View');
      expect(result.current.ownViews).toHaveLength(1);
    });

    it('invalidates the own views list after a successful delete', async () => {
      const { wrapper, queryClient } = makeWrapper();
      queryClient.setQueryData<View[]>(viewKeys.ownList(), [makeView('v1', 'My View')]);
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await act(async () => result.current.deleteView('v1'));

      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: viewKeys.ownList(),
        refetchType: 'all',
      });
    });

    it('still invalidates the own views list when the DELETE request fails', async () => {
      mockUserRequest.mockImplementation((method: string) => {
        if (method === 'DELETE') return Promise.reject(new Error('Server error'));
        return Promise.resolve({ records: [makeSimpleView('v1', 'My View')] });
      });
      const { wrapper, queryClient } = makeWrapper();
      queryClient.setQueryData<View[]>(viewKeys.ownList(), [makeView('v1', 'My View')]);
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

      await act(async () => result.current.deleteView('v1'));

      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: viewKeys.ownList(),
        refetchType: 'all',
      });
    });
  });
});

describe('useViewsData — paging', () => {
  const pageOfViews = (page: number, totalCount: number) => ({
    records: [makeSimpleView(`v${page}`, `View page ${page}`)],
    metadata: { totalCount },
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockServiceGet.mockResolvedValue({ records: [], metadata: { totalCount: 0 } });
    mockPollOperation.mockResolvedValue({ id: 'op-123', status: 'COMPLETED' });
  });

  it('reports how many pages the server says there are', async () => {
    mockUserRequest.mockResolvedValue(pageOfViews(1, 45));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

    await waitFor(() => expect(result.current.ownPagination.total).toBe(45));
    expect(result.current.ownPagination.pageCount).toBe(5);
    expect(result.current.ownPagination.page).toBe(1);
    expect(result.current.ownPagination.startIndex).toBe(0);
  });

  it('asks the server for the next page', async () => {
    mockUserRequest.mockResolvedValue(pageOfViews(1, 45));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
    await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

    mockUserRequest.mockResolvedValue(pageOfViews(2, 45));
    act(() => result.current.ownPagination.goNext());

    await waitFor(() =>
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow&page=2&limit=10&include=metadata',
      ),
    );
    expect(result.current.ownPagination.page).toBe(2);
    expect(result.current.ownPagination.startIndex).toBe(10);
  });

  it('steps back when the page it is on no longer exists', async () => {
    mockUserRequest.mockResolvedValue(pageOfViews(1, 45));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
    await waitFor(() => expect(result.current.ownPagination.pageCount).toBe(5));

    mockUserRequest.mockResolvedValue(pageOfViews(2, 45));
    act(() => result.current.ownPagination.goNext());
    await waitFor(() => expect(result.current.ownPagination.page).toBe(2));

    mockUserRequest.mockResolvedValue({ records: [], metadata: { totalCount: 12 } });
    act(() => result.current.ownPagination.goNext());

    await waitFor(() =>
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow&page=3&limit=10&include=metadata',
      ),
    );
    await waitFor(() => expect(result.current.ownPagination.page).toBe(2));
  });

  it('keeps later pages reachable when the server omits the total', async () => {
    // The backend is asked for include=metadata; if it answers without it we must not
    // silently strand every row past the first page.
    mockUserRequest.mockResolvedValue({
      records: Array.from({ length: 10 }, (_, i) => makeSimpleView(`v${i + 1}`, `View ${i + 1}`)),
    });
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

    await waitFor(() => expect(result.current.ownViews).toHaveLength(10));
    expect(result.current.ownPagination.pageCount).toBe(2);

    mockUserRequest.mockResolvedValue({
      records: [makeSimpleView('v11', 'View 11')],
    });
    act(() => result.current.ownPagination.goNext());

    await waitFor(() =>
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow&page=2&limit=10&include=metadata',
      ),
    );
    await waitFor(() => expect(result.current.ownPagination.total).toBe(11));
    expect(result.current.ownPagination.pageCount).toBe(2);
  });

  it('stays on one page when a short page arrives without a total', async () => {
    mockUserRequest.mockResolvedValue({
      records: [makeSimpleView('v1', 'View 1')],
    });
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

    await waitFor(() => expect(result.current.ownViews).toHaveLength(1));

    expect(result.current.ownPagination.pageCount).toBe(1);
    expect(result.current.ownPagination.total).toBe(1);
  });

  it('asks the server for the last page, then the first', async () => {
    mockUserRequest.mockResolvedValue(pageOfViews(1, 45));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });
    await waitFor(() => expect(result.current.ownPagination.pageCount).toBe(5));

    act(() => result.current.ownPagination.goLast());

    await waitFor(() =>
      expect(mockUserRequest).toHaveBeenCalledWith(
        'GET',
        '/views?game=wow&page=5&limit=10&include=metadata',
      ),
    );
    expect(result.current.ownPagination.page).toBe(5);
    expect(result.current.ownPagination.startIndex).toBe(40);

    act(() => result.current.ownPagination.goFirst());

    await waitFor(() => expect(result.current.ownPagination.page).toBe(1));
    expect(result.current.ownPagination.startIndex).toBe(0);
  });

  it('counts the server page, not the pending views merged into it', async () => {
    mockPollOperation.mockReturnValue(new Promise(() => {}));
    mockUserRequest.mockResolvedValue(pageOfViews(1, 45));
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useViewsData(true, 'wow'), { wrapper });

    await waitFor(() => expect(result.current.ownPagination.count).toBe(1));

    act(() => result.current.createView(makeView('op-123', 'Pending View', 'pending')));

    await waitFor(() => expect(result.current.ownViews).toHaveLength(2));
    expect(result.current.ownPagination.count).toBe(1);
  });
});
