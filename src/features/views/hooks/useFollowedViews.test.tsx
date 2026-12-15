import React from 'react';
import { renderHook, act, waitFor, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { SimpleView } from '@/features/views/api/view-types.ts';
import { useFollowedViews } from './useFollowedViews.ts';

const mockUserRequest = vi.fn();
const mockUserRequestVoid = vi.fn();
let isAuthenticated = true;

vi.mock('@/shared/api/httpClient.ts', () => ({
  userRequest: (...args: unknown[]) => mockUserRequest(...args),
  userRequestVoid: (...args: unknown[]) => mockUserRequestVoid(...args),
}));

vi.mock('@/app/hooks.ts', () => ({ useAppSelector: () => isAuthenticated }));

const ladder: SimpleView = {
  id: 'ladder-1',
  name: '12p',
  owners: ['kakoshi'],
  published: true,
  entitiesIds: [6, 7],
  game: 'LOL',
  featured: false,
};

const renderFollowedViews = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useFollowedViews('lol'), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    ),
  });
};

describe('useFollowedViews', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    isAuthenticated = true;
    mockUserRequestVoid.mockResolvedValue(undefined);
  });

  it('lists the followed ladders of the game', async () => {
    mockUserRequest.mockResolvedValue({ records: [ladder] });

    const { result } = renderFollowedViews();

    expect(result.current.followedViews).toBeNull();
    await waitFor(() => expect(result.current.followedViews).toEqual([ladder]));
    expect(mockUserRequest).toHaveBeenCalledWith('GET', '/views?followed=true&game=lol');
  });

  it('asks for nothing when signed out', () => {
    isAuthenticated = false;

    const { result } = renderFollowedViews();

    expect(result.current.followedViews).toBeNull();
    expect(mockUserRequest).not.toHaveBeenCalled();
  });

  it('follows a ladder and refreshes the list', async () => {
    mockUserRequest.mockResolvedValueOnce({ records: [] });
    mockUserRequest.mockResolvedValueOnce({ records: [ladder] });
    const { result } = renderFollowedViews();
    await waitFor(() => expect(result.current.followedViews).toEqual([]));

    act(() => result.current.follow('ladder-1'));

    await waitFor(() => expect(result.current.followedViews).toEqual([ladder]));
    expect(mockUserRequestVoid).toHaveBeenCalledWith('PUT', '/views/ladder-1/follow');
    expect(screen.getByText('Added to your ladders')).toBeInTheDocument();
  });

  it('explains why a ladder could not be followed', async () => {
    mockUserRequest.mockResolvedValue({ records: [] });
    mockUserRequestVoid.mockRejectedValue(new ApiError(400, 'x', 'VIEW_NOT_PUBLISHED'));
    const { result } = renderFollowedViews();

    act(() => result.current.follow('ladder-1'));

    expect(
      await screen.findByText("This ladder is private, so it can't be followed."),
    ).toBeInTheDocument();
  });

  it('unfollows a ladder and refreshes the list', async () => {
    mockUserRequest.mockResolvedValueOnce({ records: [ladder] });
    mockUserRequest.mockResolvedValueOnce({ records: [] });
    const { result } = renderFollowedViews();
    await waitFor(() => expect(result.current.followedViews).toEqual([ladder]));

    act(() => result.current.unfollow('ladder-1'));

    await waitFor(() => expect(result.current.followedViews).toEqual([]));
    expect(mockUserRequestVoid).toHaveBeenCalledWith('DELETE', '/views/ladder-1/follow');
  });

  it('drops a ladder its owner has just deleted, without an error', async () => {
    mockUserRequest.mockResolvedValueOnce({ records: [ladder] });
    mockUserRequest.mockResolvedValueOnce({ records: [] });
    mockUserRequestVoid.mockRejectedValue(new ApiError(404, 'x', 'VIEW_NOT_FOLLOWED'));
    const { result } = renderFollowedViews();
    await waitFor(() => expect(result.current.followedViews).toEqual([ladder]));

    act(() => result.current.unfollow('ladder-1'));

    await waitFor(() => expect(result.current.followedViews).toEqual([]));
    expect(screen.queryByText(/Failed to unfollow/)).not.toBeInTheDocument();
  });

  it('says so when a ladder could not be unfollowed', async () => {
    mockUserRequest.mockResolvedValue({ records: [ladder] });
    mockUserRequestVoid.mockRejectedValue(new Error('network'));
    const { result } = renderFollowedViews();

    act(() => result.current.unfollow('ladder-1'));

    expect(await screen.findByText(/Failed to unfollow ladder/)).toBeInTheDocument();
  });
});
