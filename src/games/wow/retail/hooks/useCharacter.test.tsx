import { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useCharacter } from './useCharacter.ts';

const mockGet = vi.fn();
const mockSync = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceGet: (...args: unknown[]) => mockGet(...args),
  serviceRequest: (...args: unknown[]) => mockSync(...args),
}));

const THRALL = { name: 'thrall', region: 'eu', realm: 'tarren-mill' };
const JAINA = { name: 'jaina', region: 'eu', realm: 'tarren-mill' };

const synced = (minutesAgo: number, score: number) => ({
  data: { score },
  lastSyncedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
});

const renderCharacter = (character = THRALL, queryClient = newClient()) =>
  renderHook(() => useCharacter(character), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe('useCharacter', () => {
  beforeEach(() => vi.resetAllMocks());

  it('leaves data under 15 minutes old as it is', async () => {
    mockGet.mockResolvedValue(synced(5, 3000));
    const { result } = renderCharacter();

    await waitFor(() => expect(result.current.updated).toBe('Updated 5 minutes ago'));

    expect(mockSync).not.toHaveBeenCalled();
    expect(result.current.canUpdate).toBe(false);
  });

  it('shows older data while it updates, then the new', async () => {
    mockGet.mockResolvedValue(synced(60, 3000));
    let finish = (_: unknown) => {};
    mockSync.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result } = renderCharacter();

    await waitFor(() => expect(result.current.isSyncing).toBe(true));
    expect(result.current.profile?.score).toBe(3000);

    await act(async () => finish(synced(0, 3100)));

    await waitFor(() => expect(result.current.profile?.score).toBe(3100));
    expect(result.current.updated).toBe('Updated just now');
    expect(mockSync).toHaveBeenCalledTimes(1);
  });

  it('keeps the old data when the update fails, and does not try again on its own', async () => {
    mockGet.mockResolvedValue(synced(60, 3000));
    mockSync.mockRejectedValue(new ApiError(503, '', 'THIRD_PARTY_UNAVAILABLE'));
    const { result, rerender } = renderCharacter();

    await waitFor(() => expect(result.current.failure?.canRetry).toBe(true));
    rerender();

    expect(result.current.profile?.score).toBe(3000);
    expect(result.current.canUpdate).toBe(true);
    expect(mockSync).toHaveBeenCalledTimes(1);
  });

  it('syncs a character without saved data', async () => {
    mockGet.mockRejectedValue(new ApiError(404, '', 'NOT_FOUND'));
    mockSync.mockResolvedValue(synced(0, 2500));
    const { result } = renderCharacter();

    await waitFor(() => expect(result.current.profile?.score).toBe(2500));

    expect(result.current.failure).toBeNull();
  });

  it('loads again, without a sync, when loading failed', async () => {
    mockGet.mockRejectedValueOnce(new ApiError(500)).mockResolvedValue(synced(5, 3000));
    const { result } = renderCharacter();
    await waitFor(() => expect(result.current.failure?.canRetry).toBe(true));

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.profile?.score).toBe(3000));
    expect(mockSync).not.toHaveBeenCalled();
  });

  it('never shows the update of a character that was closed in the next one', async () => {
    const queryClient = newClient();
    mockGet.mockResolvedValueOnce(synced(60, 3000)).mockResolvedValueOnce(synced(5, 1000));
    let finish = (_: unknown) => {};
    mockSync.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const thrall = renderCharacter(THRALL, queryClient);
    await waitFor(() => expect(thrall.result.current.isSyncing).toBe(true));
    thrall.unmount();

    const jaina = renderCharacter(JAINA, queryClient);
    await waitFor(() => expect(jaina.result.current.profile?.score).toBe(1000));
    await act(async () => finish(synced(0, 3100)));

    expect(jaina.result.current.profile?.score).toBe(1000);
  });
});
