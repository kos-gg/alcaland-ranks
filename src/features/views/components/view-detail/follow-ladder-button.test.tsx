import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/ApiError.ts';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { FollowLadderButton } from './follow-ladder-button.tsx';

const VIEW_ID = '4aec2617-403e-46dd-9456-ee2350ca5df9';
const forbidden = () => Promise.reject(new ApiError(403, 'x', 'FORBIDDEN'));
const never = () => new Promise(() => {});

const mockDetail = vi.fn();
const mockFollowed = vi.fn();
const mockUserRequestVoid = vi.fn();
let auth: { accessToken: string | null; username: string | null };

vi.mock('@/shared/api/httpClient.ts', () => ({
  userRequest: (_method: string, path: string) =>
    path.startsWith('/views?') ? mockFollowed() : mockDetail(),
  userRequestVoid: (...args: unknown[]) => mockUserRequestVoid(...args),
}));

vi.mock('@/app/hooks.ts', () => ({
  useAppSelector: (selector: (state: unknown) => unknown) => selector({ auth }),
}));

function Login() {
  return <p>Login, then {useLocation().state.from}</p>;
}

const renderButton = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <GameContext.Provider value="lol">
          <MemoryRouter initialEntries={[`/lol/${VIEW_ID}?queue=flex`]}>
            <Routes>
              <Route path="/lol/:id" element={<FollowLadderButton viewId={VIEW_ID} />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </MemoryRouter>
        </GameContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );

describe('FollowLadderButton', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth = { accessToken: 'token', username: 'eric' };
    mockDetail.mockImplementation(forbidden);
    mockFollowed.mockResolvedValue({ records: [] });
    mockUserRequestVoid.mockResolvedValue(undefined);
  });

  it("follows someone else's ladder", async () => {
    mockFollowed.mockResolvedValueOnce({ records: [] });
    mockFollowed.mockResolvedValueOnce({ records: [{ id: VIEW_ID }] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Follow' }));

    expect(await screen.findByRole('button', { name: 'Following' })).toBeEnabled();
    expect(mockUserRequestVoid).toHaveBeenCalledWith('PUT', `/views/${VIEW_ID}/follow`);
  });

  it('already says Following, and waits, while it is being saved', async () => {
    mockUserRequestVoid.mockImplementation(never);
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Follow' }));

    const button = await screen.findByRole('button', { name: 'Following' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('goes back to Follow when it could not be saved', async () => {
    mockUserRequestVoid.mockRejectedValue(new Error('network'));
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Follow' }));

    expect(await screen.findByText(/Failed to follow ladder/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Follow' })).toBeEnabled();
  });

  it('unfollows a followed ladder', async () => {
    mockFollowed.mockResolvedValueOnce({ records: [{ id: VIEW_ID }] });
    mockFollowed.mockResolvedValueOnce({ records: [] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Following' }));

    expect(await screen.findByRole('button', { name: 'Follow' })).toBeEnabled();
    expect(mockUserRequestVoid).toHaveBeenCalledWith('DELETE', `/views/${VIEW_ID}/follow`);
  });

  it('sends a signed-out visitor to the login, and back to the same ladder', async () => {
    auth = { accessToken: null, username: null };
    renderButton();

    await userEvent.click(screen.getByRole('button', { name: 'Follow' }));

    expect(screen.getByText(`Login, then /lol/${VIEW_ID}?queue=flex`)).toBeInTheDocument();
  });

  it('shows nothing until it knows whose ladder it is', async () => {
    mockDetail.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockFollowed).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows nothing until it knows whether it is followed', async () => {
    mockFollowed.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it.each([
    ["the user's own ladder", { owners: ['eric'] }],
    ["a guild's ladder", { owners: ['kakoshi'], extraArguments: { type: 'wow', isGuild: true } }],
  ])('shows nothing in %s', async (_, detail) => {
    mockDetail.mockResolvedValue(detail);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    await waitFor(() => expect(mockFollowed).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
