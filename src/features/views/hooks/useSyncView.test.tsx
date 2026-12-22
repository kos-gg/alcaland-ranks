import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import syncingViewsReducer, { syncEnded } from '@/app/syncingViewsSlice.ts';
import { useSyncView } from './useSyncView.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';

const mockCreateSyncTask = vi.fn();
const mockPollSyncTask = vi.fn();

vi.mock('@/features/views/api/taskApi', () => ({
  createSyncTask: (...args: unknown[]) => mockCreateSyncTask(...args),
  pollSyncTask: (...args: unknown[]) => mockPollSyncTask(...args),
}));

const mockShowInfo = vi.fn();
const mockShowError = vi.fn();

vi.mock('@/shared/components/toaster/toast.ts', () => ({
  useToast: () => ({ showInfo: mockShowInfo, showError: mockShowError }),
}));

const VIEW_ID = 'aB3xK9pQ';
const COOLDOWN_KEY = `alcaland:cooldown:${VIEW_ID}`;

const makeTask = (
  status: 'SUCCESSFUL' | 'ERROR',
  { retryAfter = null }: { retryAfter?: string | null } = {},
) => ({
  id: 'task-1',
  type: 'CACHE_GAME_VIEW_DATA_TASK',
  taskStatus: { status, retryAfter },
  inserted: new Date().toISOString(),
});

const makeWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const store = configureStore({ reducer: { syncingViews: syncingViewsReducer } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );
  return { wrapper, queryClient, store };
};

describe('useSyncView', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // Initial state
  // ---------------------------------------------------------------------------

  it('is disabled and shows a countdown when an active cooldown is stored', () => {
    const future = new Date(Date.now() + 90_000).toISOString();
    localStorage.setItem(COOLDOWN_KEY, future);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    expect(result.current.isDisabled).toBe(true);
    expect(result.current.countdownLabel).toMatch(/\d/);
  });

  it('ignores an expired cooldown stored in localStorage', () => {
    const past = new Date(Date.now() - 1000).toISOString();
    localStorage.setItem(COOLDOWN_KEY, past);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    expect(result.current.isDisabled).toBe(false);
    expect(result.current.countdownLabel).toBeNull();
  });

  // ---------------------------------------------------------------------------
  // triggerSync no-ops
  // ---------------------------------------------------------------------------

  it('triggerSync is a no-op when an active cooldown is stored', async () => {
    const future = new Date(Date.now() + 60_000).toISOString();
    localStorage.setItem(COOLDOWN_KEY, future);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });
    expect(mockCreateSyncTask).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // In-flight state
  // ---------------------------------------------------------------------------

  it('sets isRunning to true and disables the button while the task is in-flight', async () => {
    let resolveCreate!: (v: { id: string }) => void;
    mockCreateSyncTask.mockReturnValue(new Promise((r) => (resolveCreate = r)));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    act(() => {
      void result.current.triggerSync();
    });

    expect(result.current.isRunning).toBe(true);
    expect(result.current.isDisabled).toBe(true);

    // Resolve to let the hook clean up
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL'));
    await act(async () => {
      resolveCreate({ id: 'task-1' });
    });
  });

  it('does not start a second sync while one is already running', async () => {
    let resolveCreate!: (v: { id: string }) => void;
    mockCreateSyncTask.mockReturnValue(new Promise((r) => (resolveCreate = r)));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    act(() => {
      void result.current.triggerSync();
    });

    expect(result.current.isRunning).toBe(true);

    await act(async () => {
      result.current.triggerSync();
    });

    expect(mockCreateSyncTask).toHaveBeenCalledTimes(1);

    // Clean up
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL'));
    await act(async () => {
      resolveCreate({ id: 'task-1' });
    });
  });

  // ---------------------------------------------------------------------------
  // Successful sync
  // ---------------------------------------------------------------------------

  it('sets statusMessage to "Synced successfully" on success without retryAfter', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.isRunning).toBe(false);
    expect(result.current.statusMessage).toBe('Synced successfully');
  });

  it('tells the user the ladder synced', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(mockShowInfo).toHaveBeenCalledWith('Ladder synced');
    expect(mockShowError).not.toHaveBeenCalled();
  });

  it('invalidates the view data query after a successful sync', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL'));
    const { wrapper, queryClient } = makeWrapper();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: viewKeys.data(VIEW_ID) });
  });

  it('sets cooldown and stores it in localStorage on success with retryAfter', async () => {
    const future = new Date(Date.now() + 60_000).toISOString();
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('SUCCESSFUL', { retryAfter: future }));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.isDisabled).toBe(true);
    expect(result.current.countdownLabel).not.toBeNull();
    expect(localStorage.getItem(COOLDOWN_KEY)).toBe(future);
  });

  // ---------------------------------------------------------------------------
  // Slow sync
  // ---------------------------------------------------------------------------

  it('asks for patience when the sync takes long, and tells when it ends', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValueOnce(null).mockResolvedValueOnce(makeTask('SUCCESSFUL'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(mockShowInfo.mock.calls).toEqual([
      ['Ladder is taking longer than usual to sync. Hang on a little longer.'],
      ['Ladder synced'],
    ]);
  });

  it('does not call a sync failed when it stops waiting for it', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(null);
    const { wrapper, queryClient } = makeWrapper();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(mockShowInfo).toHaveBeenLastCalledWith(
      'Ladder is taking longer than expected. Check it in a few minutes.',
    );
    expect(mockShowError).not.toHaveBeenCalled();
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: viewKeys.data(VIEW_ID) });
    expect(result.current.isDisabled).toBe(false);
    expect(result.current.statusMessage).toBeNull();
  });

  it.each([
    ['a ladder of characters', { isGuild: false }, 60_000],
    ['a guild ladder', { isGuild: true }, 120_000],
  ])('waits for %s as long as its size needs', async (_, extraArguments, limitMs) => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(null);
    const { wrapper, queryClient } = makeWrapper();
    queryClient.setQueryData(viewKeys.data(VIEW_ID), {
      data: Array.from({ length: 50 }),
      extraArguments,
    });

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    const waitedMs = mockPollSyncTask.mock.calls.reduce((total, [, ms]) => total + ms, 0);
    expect(waitedMs).toBe(limitMs);
  });

  // ---------------------------------------------------------------------------
  // Error cases
  // ---------------------------------------------------------------------------

  it('sets statusMessage to "Synced too recently" on ERROR with retryAfter', async () => {
    const future = new Date(Date.now() + 60_000).toISOString();
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('ERROR', { retryAfter: future }));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.statusMessage).toBe('Synced too recently');
    expect(result.current.isDisabled).toBe(true);
  });

  it('sets "Sync failed" on ERROR without retryAfter', async () => {
    mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
    mockPollSyncTask.mockResolvedValue(makeTask('ERROR'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.statusMessage).toBe('Sync failed');
    expect(mockShowError).toHaveBeenCalledWith('Ladder failed to sync');
    expect(mockShowInfo).not.toHaveBeenCalled();
  });

  it('sets statusMessage to "Sync failed — please try again" on network error', async () => {
    mockCreateSyncTask.mockRejectedValue(new Error('Network error'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.statusMessage).toBe('Sync failed — please try again');
    expect(result.current.isRunning).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // Leaving the ladder while it syncs
  // ---------------------------------------------------------------------------

  describe('leaving the ladder while it syncs', () => {
    const syncAndLeave = async () => {
      let endTask!: (task: ReturnType<typeof makeTask>) => void;
      mockCreateSyncTask.mockResolvedValue({ id: 'task-1' });
      mockPollSyncTask.mockReturnValue(new Promise((r) => (endTask = r)));
      const setup = makeWrapper();
      setup.queryClient.setQueryData(viewKeys.data(VIEW_ID), { viewName: 'TSALAB', data: [] });

      const { result, unmount } = renderHook(() => useSyncView(VIEW_ID), setup);
      await act(async () => {
        result.current.triggerSync();
      });
      unmount();
      return { ...setup, endTask };
    };

    it('is still syncing when the user comes back, and counts down once it ends', async () => {
      const { wrapper, endTask } = await syncAndLeave();

      const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
      expect(result.current.isRunning).toBe(true);
      expect(result.current.isDisabled).toBe(true);

      const retryAfter = new Date(Date.now() + 60_000).toISOString();
      await act(async () => endTask(makeTask('SUCCESSFUL', { retryAfter })));

      expect(result.current.isRunning).toBe(false);
      expect(result.current.countdownLabel).toMatch(/\d/);
    });

    it('refreshes the ladder and names it, wherever the user is', async () => {
      const { queryClient, endTask } = await syncAndLeave();

      await act(async () => endTask(makeTask('SUCCESSFUL')));

      expect(queryClient.getQueryState(viewKeys.data(VIEW_ID))?.isInvalidated).toBe(true);
      expect(mockShowInfo).toHaveBeenCalledWith('TSALAB synced');
    });

    it('does not mark another ladder as syncing', async () => {
      const { wrapper } = await syncAndLeave();

      const { result } = renderHook(() => useSyncView('otherOne'), { wrapper });

      expect(result.current.isRunning).toBe(false);
    });

    it('says nothing of a ladder deleted in the meantime', async () => {
      const { store, endTask } = await syncAndLeave();

      act(() => {
        store.dispatch(syncEnded(VIEW_ID));
      });
      await act(async () => endTask(makeTask('ERROR')));

      expect(mockShowInfo).not.toHaveBeenCalled();
      expect(mockShowError).not.toHaveBeenCalled();
    });
  });
});
