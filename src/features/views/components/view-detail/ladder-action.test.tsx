import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/ApiError.ts';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { LadderAction } from './ladder-action.tsx';

const VIEW_ID = '4aec2617-403e-46dd-9456-ee2350ca5df9';
const forbidden = () => Promise.reject(new ApiError(403, 'x', 'FORBIDDEN'));
const never = () => new Promise(() => {});

const mockDetail = vi.fn();
const mockFollowed = vi.fn();
const mockData = vi.fn();
const mockCreate = vi.fn();
const mockLeave = vi.fn();
const mockOperation = vi.fn();
const mockUserRequestVoid = vi.fn();
let auth: { accessToken: string | null; username: string | null };

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceGet: (path: string) => (path.startsWith('/operations/') ? mockOperation() : mockData()),
  userRequest: (method: string, path: string, body?: object) => {
    if (method === 'POST') return mockCreate(body);
    if (method === 'DELETE') return mockLeave(path);
    return path.startsWith('/views?') ? mockFollowed() : mockDetail();
  },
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
              <Route path="/lol/:id" element={<LadderAction viewId={VIEW_ID} />} />
              <Route path="/lol" element={<p>Your ladders</p>} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </MemoryRouter>
        </GameContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );

const GUILD = { type: 'wow_forever', name: 'tsalab', region: 'eu', blizzardId: 1 };

describe('LadderAction', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth = { accessToken: 'token', username: 'eric' };
    mockDetail.mockImplementation(forbidden);
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: null, data: [] });
    mockFollowed.mockResolvedValue({ records: [] });
    mockUserRequestVoid.mockResolvedValue(undefined);
    mockOperation.mockResolvedValue({ id: 'op', status: 'COMPLETED' });
    mockLeave.mockResolvedValue({ id: 'op-leave' });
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

    await userEvent.click(await screen.findByRole('button', { name: 'Follow' }));

    expect(screen.getByText(`Login, then /lol/${VIEW_ID}?queue=flex`)).toBeInTheDocument();
  });

  it('shows nothing until it knows whose ladder it is', async () => {
    mockDetail.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockData).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows nothing until it knows whether it is followed', async () => {
    mockFollowed.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows nothing until it knows whether it is of a guild', async () => {
    mockData.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it("invites someone to the user's own ladder with a new link each time", async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    mockCreate.mockResolvedValueOnce({ token: 'tok/1', expiresAt: '2026-12-15T11:00:00Z' });
    mockCreate.mockResolvedValueOnce({ token: 'tok2', expiresAt: '2026-12-15T11:00:00Z' });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Invite' }));
    const link = await screen.findByRole('textbox', { name: 'Invitation link' });
    expect(link).toHaveValue(`${window.location.origin}/lol/${VIEW_ID}?invite=tok%2F1`);

    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    await userEvent.click(screen.getByRole('button', { name: 'Invite' }));
    expect(await screen.findByRole('textbox', { name: 'Invitation link' })).toHaveValue(
      `${window.location.origin}/lol/${VIEW_ID}?invite=tok2`,
    );
  });

  it('copies the invitation link', async () => {
    const user = userEvent.setup();
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    mockCreate.mockResolvedValue({ token: 'tok', expiresAt: '2026-12-15T11:00:00Z' });
    renderButton();

    await user.click(await screen.findByRole('button', { name: 'Invite' }));
    await user.click(await screen.findByRole('button', { name: 'Copy link' }));

    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/lol/${VIEW_ID}?invite=tok`,
    );
  });

  it('asks to publish the ladder before inviting to it', async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    mockCreate.mockRejectedValue(new ApiError(400, 'x', 'VIEW_NOT_PUBLISHED'));
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Invite' }));

    expect(await screen.findByText('Publish the ladder to invite someone.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it("joins a guild's ladder, and then offers to leave it", async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockImplementationOnce(forbidden).mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    mockCreate.mockResolvedValue({
      id: 'op-join',
      type: 'VIEW_OWNER_TO_BE_JOINED',
      resourceId: VIEW_ID,
    });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Join' }));

    expect(await screen.findByText('You joined Tsalab')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Leave' })).toBeEnabled();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Tsalab',
        entities: [{ type: 'wow_forever', name: 'tsalab', region: 'eu' }],
      }),
    );
  });

  it("sends a signed-out visitor to the login before joining a guild's ladder", async () => {
    auth = { accessToken: null, username: null };
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Join' }));

    expect(screen.getByText(/Login, then/)).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('leaves a guild ladder that has other owners, and then offers to join it', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    mockLeave.mockImplementation(() => {
      mockDetail.mockImplementation(forbidden);
      return Promise.resolve({ id: 'op-leave' });
    });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));

    expect(await screen.findByText('You left Tsalab')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Join' })).toBeEnabled();
    expect(mockLeave).toHaveBeenCalledWith(`/views/${VIEW_ID}`);
  });

  it('asks the last owner to confirm, even if they became it after opening the page', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValueOnce({ owners: ['kakoshi', 'eric'] });
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));

    const confirm = await screen.findByRole('button', { name: 'Leave and delete' });
    expect(mockLeave).not.toHaveBeenCalled();
    await userEvent.click(confirm);

    expect(await screen.findByText('Your ladders')).toBeInTheDocument();
    expect(mockLeave).toHaveBeenCalledTimes(1);
  });

  it('keeps the ladder when its last owner cancels', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(await screen.findByRole('button', { name: 'Leave' })).toBeEnabled();
    expect(mockLeave).not.toHaveBeenCalled();
  });

  it('deletes nothing when an admin had already left the ladder elsewhere', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValueOnce({ owners: ['kakoshi', 'eric'] });
    mockDetail.mockResolvedValue({ owners: ['kakoshi'] });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));

    expect(await screen.findByRole('button', { name: 'Join' })).toBeEnabled();
    expect(mockLeave).not.toHaveBeenCalled();
  });

  it('still offers to leave when it failed', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    mockOperation.mockResolvedValue({ id: 'op-leave', status: 'FAILED' });
    renderButton();

    await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));

    expect(await screen.findByText(/Failed to leave ladder/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Leave' })).toBeEnabled();
  });
});
