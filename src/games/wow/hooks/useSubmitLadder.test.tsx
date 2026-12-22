import { ReactNode } from 'react';
import { act, renderHook, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { useSubmitLadder } from './useSubmitLadder.ts';

const mockUserRequest = vi.fn();
const mockServiceGet = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  userRequest: (...args: unknown[]) => mockUserRequest(...args),
  serviceGet: (...args: unknown[]) => mockServiceGet(...args),
}));

const METHOD: NewLadder = {
  name: 'Method',
  entities: [{ type: 'wow' }],
  game: 'WOW',
  extraArguments: { type: 'wow', isGuild: true },
};

const JOINING = { id: 'op-join', type: 'VIEW_OWNER_TO_BE_JOINED', resourceId: 'view-method' };

const onClose = vi.fn();
const onCreateView = vi.fn();
const recheckGuild = vi.fn();

const renderSubmit = (trackedViewId: string | null = 'view-method', ownViewIds: string[] = []) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(viewKeys.ownListPage('wow', 1), {
    views: ownViewIds.map((id) => ({ simpleView: { id } })),
    totalCount: ownViewIds.length,
  });
  const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/wow']}>
        <GameContext.Provider value="wow">
          <ToastProvider>{children}</ToastProvider>
        </GameContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  const rendered = renderHook(
    () => ({
      form: useSubmitLadder({ onClose, onCreateView, trackedViewId, recheckGuild }),
      path: useLocation().pathname,
    }),
    { wrapper },
  );
  return { ...rendered, invalidateQueries };
};

describe('useSubmitLadder', () => {
  beforeEach(() => vi.resetAllMocks());

  it('hands a new ladder to the list, which waits for its sync', async () => {
    mockUserRequest.mockResolvedValue({
      id: 'op-create',
      type: 'VIEW_TO_BE_CREATED',
      resourceId: 'view-new',
    });
    const { result } = renderSubmit(null);
    await act(() => result.current.form.submit(METHOD));

    expect(onCreateView).toHaveBeenCalledWith(
      expect.objectContaining({ operationId: 'op-create', status: 'pending' }),
    );
    expect(onClose).toHaveBeenCalled();
    expect(result.current.path).toBe('/wow');
  });

  it('opens the ladder of the guild once the user is one of its owners', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    mockServiceGet.mockResolvedValue({ id: 'op-join', status: 'COMPLETED' });
    const { result, invalidateQueries } = renderSubmit();
    await act(() => result.current.form.submit(METHOD));

    expect(mockServiceGet).toHaveBeenCalledWith('/operations/op-join', undefined);
    expect(result.current.path).toBe('/wow/view-method');
    expect(screen.getByRole('status')).toHaveTextContent('You joined Method');
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['views', 'own'] });
    expect(onCreateView).not.toHaveBeenCalled();
  });

  it('knows a ladder that is already in the list of the user', () => {
    const { result } = renderSubmit('view-method', ['view-method']);
    expect(result.current.form.isAlreadyOwned).toBe(true);
    expect(result.current.form.submitLabel).toBeNull();
  });

  it('takes a ladder that is not in the list of the user for one to join', () => {
    const { result } = renderSubmit('view-method', ['view-other']);
    expect(result.current.form.isAlreadyOwned).toBe(false);
  });

  it('joins too when somebody else created the ladder after the guild was checked', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    mockServiceGet.mockResolvedValue({ id: 'op-join', status: 'COMPLETED' });
    const { result } = renderSubmit(null);
    await act(() => result.current.form.submit(METHOD));

    expect(result.current.path).toBe('/wow/view-method');
  });

  it('opens the ladder when the backend says the user already owns it', async () => {
    mockUserRequest.mockRejectedValue(
      new ApiError(409, 'Conflict', 'ALREADY_VIEW_OWNER', 'view-method'),
    );
    const { result } = renderSubmit();
    await act(() => result.current.form.submit(METHOD));

    expect(result.current.path).toBe('/wow/view-method');
    expect(result.current.form.submitError).toBeNull();
  });

  it('checks the guild again when its ladder was deleted before joining it', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    mockServiceGet.mockResolvedValue({ id: 'op-join', status: 'FAILED' });
    const { result } = renderSubmit();
    await act(() => result.current.form.submit(METHOD));

    expect(recheckGuild).toHaveBeenCalled();
    expect(result.current.form.submitError).toBe(
      'That ladder no longer exists. You can create it again.',
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it('stays where the user is when they close the dialog while it joins', async () => {
    mockUserRequest.mockResolvedValue(JOINING);
    let finish = (_: unknown) => {};
    mockServiceGet.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result, unmount, invalidateQueries } = renderSubmit();
    const submitted = result.current.form.submit(METHOD);
    await vi.waitFor(() => expect(mockServiceGet).toHaveBeenCalled());
    unmount();
    finish({ id: 'op-join', status: 'COMPLETED' });
    await submitted;

    expect(invalidateQueries).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('explains the limit of ladders, which joining counts towards', async () => {
    mockUserRequest.mockRejectedValue(new ApiError(400, 'too many', 'TOO_MANY_VIEWS'));
    const { result } = renderSubmit();
    await act(() => result.current.form.submit(METHOD));

    expect(result.current.form.submitError).toBe(
      "You've reached the maximum number of ladders for this game. Delete or leave one first.",
    );
  });
});
