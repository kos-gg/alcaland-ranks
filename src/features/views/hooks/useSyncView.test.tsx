import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { wrapper, queryClient };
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
      ['This sync is taking longer than usual. Hang on a little longer.'],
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
      'This ladder is taking longer than expected. Check it in a few minutes.',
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
    expect(mockShowError).toHaveBeenCalledWith('Ladder sync failed');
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

  it('silently ignores AbortError', async () => {
    mockCreateSyncTask.mockRejectedValue(new DOMException('Aborted', 'AbortError'));
    const { wrapper } = makeWrapper();

    const { result } = renderHook(() => useSyncView(VIEW_ID), { wrapper });
    await act(async () => {
      result.current.triggerSync();
    });

    expect(result.current.statusMessage).toBeNull();
  });
});
