import { ReactNode } from 'react';
import { act, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { useJoinLadder } from './useJoinLadder.ts';

const mockUserRequest = vi.fn();
const mockServiceGet = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  userRequest: (...args: unknown[]) => mockUserRequest(...args),
  serviceGet: (...args: unknown[]) => mockServiceGet(...args),
}));

// What a game asks for to join the ladder of its guild.
const TSALAB: NewLadder = {
  name: 'Tsalab',
  entities: [{ type: 'wow_forever', name: 'tsalab', region: 'eu' }],
  game: 'WOW_FOREVER',
  extraArguments: { type: 'wow', isGuild: true },
};
const JOINING = { id: 'op-join', type: 'VIEW_OWNER_TO_BE_JOINED', resourceId: 'view-tsalab' };
const CREATING = { id: 'op-create', type: 'VIEW_TO_BE_CREATED', resourceId: 'view-new' };
const LADDER_PATH = '/wow-forever/view-tsalab';

const renderJoin = () => {
  const queryClient = new QueryClient();
  const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[LADDER_PATH]}>
        <GameContext.Provider value="wow-forever">
          <ToastProvider>{children}</ToastProvider>
        </GameContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  const { result } = renderHook(
    () => ({ ...useJoinLadder('view-tsalab'), path: useLocation().pathname }),
    { wrapper },
  );
  return { result, invalidateQueries };
};

describe('useJoinLadder', () => {
  beforeEach(() => vi.resetAllMocks());

  it('joins the ladder and stays in it, now as an owner', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    mockServiceGet.mockResolvedValue({ id: 'op-join', status: 'COMPLETED' });
    const { result, invalidateQueries } = renderJoin();

    act(() => result.current.join(TSALAB));

    expect(await screen.findByText('You joined Tsalab')).toBeInTheDocument();
    expect(result.current.path).toBe(LADDER_PATH);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['view', 'view-tsalab'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['views', 'own'] });
  });

  it('goes to the list when the ladder was deleted and a new one is being created', async () => {
    mockUserRequest.mockResolvedValue(CREATING);
    mockServiceGet.mockResolvedValue({ id: 'op-create', status: 'COMPLETED' });
    const { result, invalidateQueries } = renderJoin();

    act(() => result.current.join(TSALAB));

    expect(
      await screen.findByText('That ladder was deleted. Creating a new one for Tsalab...'),
    ).toBeInTheDocument();
    expect(result.current.path).toBe('/wow-forever');
    await waitFor(() =>
      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['views', 'own'] }),
    );
  });

  it('says so when that new ladder could not be created', async () => {
    mockUserRequest.mockResolvedValue(CREATING);
    mockServiceGet.mockResolvedValue({ id: 'op-create', status: 'FAILED' });
    const { result } = renderJoin();

    act(() => result.current.join(TSALAB));

    expect(await screen.findByText('Failed to create Tsalab')).toBeInTheDocument();
  });

  it('goes to the list when the ladder is deleted while joining it', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    mockServiceGet.mockResolvedValue({ id: 'op-join', status: 'FAILED' });
    const { result } = renderJoin();

    act(() => result.current.join(TSALAB));

    expect(await screen.findByText('That ladder no longer exists.')).toBeInTheDocument();
    expect(result.current.path).toBe('/wow-forever');
  });

  it('only refreshes when the user already was an owner', async () => {
    mockUserRequest.mockRejectedValue(new ApiError(409, 'Conflict', 'ALREADY_VIEW_OWNER'));
    const { result, invalidateQueries } = renderJoin();

    act(() => result.current.join(TSALAB));

    await waitFor(() =>
      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['view', 'view-tsalab'] }),
    );
    expect(screen.queryByText(/Failed/)).not.toBeInTheDocument();
  });

  it.each([
    [
      'the user has too many ladders',
      new ApiError(400, 'x', 'TOO_MANY_VIEWS'),
      "You've reached the maximum number of ladders for this game. Delete or leave one first.",
    ],
    ['anything else fails', new Error('network'), 'Failed to join ladder — please try again'],
  ])('explains it when %s', async (_, error, message) => {
    mockUserRequest.mockRejectedValue(error);
    const { result } = renderJoin();

    act(() => result.current.join(TSALAB));

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(result.current.path).toBe(LADDER_PATH);
  });
});
