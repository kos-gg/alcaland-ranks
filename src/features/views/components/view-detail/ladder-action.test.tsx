import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/ApiError.ts';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { LadderAction } from './ladder-action.tsx';
import { LadderMenu } from './ladder-menu.tsx';

const VIEW_ID = 'h4LcV8yE';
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
  useAppDispatch: () => vi.fn(),
  useAppSelector: (selector: (state: unknown) => unknown) => selector({ auth }),
}));

function Login() {
  return <p>Login, then {useLocation().state.from}</p>;
}

function Address() {
  const { pathname, search } = useLocation();
  return <p>At {pathname + search}</p>;
}

const GUILD = { type: 'wow_forever', name: 'tsalab', region: 'eu', blizzardId: 1 } as const;

// What a game asks for to join the ladder of its guild.
const toGuildLadder = (group: ViewGroup, name: string): NewLadder => ({
  name,
  entities: [{ type: group.type, name: group.name, region: group.region }],
  game: 'WOW_FOREVER',
  extraArguments: { type: 'wow', isGuild: true },
});

const renderButton = (search = '?queue=flex') =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <GameContext.Provider value="lol">
          <MemoryRouter initialEntries={[`/lol/${VIEW_ID}${search}`]}>
            <Routes>
              <Route
                path="/lol/:id"
                element={
                  <>
                    {/* The header's ways in, then its menu, as it puts them. */}
                    <LadderAction viewId={VIEW_ID} toGuildLadder={toGuildLadder} />
                    <LadderMenu viewId={VIEW_ID} />
                    <Address />
                  </>
                }
              />
              <Route path="/lol" element={<p>Your ladders</p>} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </MemoryRouter>
        </GameContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );

/** Opens the header's "⋯" menu. */
const openMenu = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'More actions' }));

/** Picks one of the actions in the header's "⋯" menu. */
const choose = async (action: string) => {
  await openMenu();
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
};

/** Only Copy link, which anyone has: the ladder's own actions aren't shown yet. */
const showsOnlyCopyLink = () =>
  expect(screen.getAllByRole('button')).toEqual([
    screen.getByRole('button', { name: 'Copy link' }),
  ]);

/** Only the "⋯" menu, as its owners have it when there is nothing else to show. */
const showsOnlyTheMenu = () =>
  expect(screen.getAllByRole('button')).toEqual([
    screen.getByRole('button', { name: 'More actions' }),
  ]);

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

  it('marks a followed ladder as such, pressed', async () => {
    mockFollowed.mockResolvedValue({ records: [{ id: VIEW_ID }] });
    renderButton();

    expect(await screen.findByRole('button', { name: 'Following' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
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
    showsOnlyCopyLink();
  });

  it('shows nothing until it knows whether it is followed', async () => {
    mockFollowed.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    showsOnlyCopyLink();
  });

  it('shows nothing until it knows whether it is of a guild', async () => {
    mockData.mockImplementation(never);
    renderButton();

    await waitFor(() => expect(mockDetail).toHaveBeenCalled());
    showsOnlyCopyLink();
  });

  it("invites someone to the user's own ladder with a new link each time", async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    mockCreate.mockResolvedValueOnce({ token: 'tok/1', expiresAt: '2026-12-15T11:00:00Z' });
    mockCreate.mockResolvedValueOnce({ token: 'tok2', expiresAt: '2026-12-15T11:00:00Z' });
    renderButton();

    await choose('Invite an owner…');
    const link = await screen.findByRole('textbox', { name: 'Invitation link' });
    expect(link).toHaveValue(`${window.location.origin}/lol/${VIEW_ID}?invite=tok%2F1`);

    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    await choose('Invite an owner…');
    expect(await screen.findByRole('textbox', { name: 'Invitation link' })).toHaveValue(
      `${window.location.origin}/lol/${VIEW_ID}?invite=tok2`,
    );
  });

  it('copies the invitation link', async () => {
    const user = userEvent.setup();
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    mockCreate.mockResolvedValue({ token: 'tok', expiresAt: '2026-12-15T11:00:00Z' });
    renderButton();

    await user.click(await screen.findByRole('button', { name: 'More actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Invite an owner…' }));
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

    await choose('Invite an owner…');

    expect(await screen.findByText('Publish the ladder to invite someone.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('deletes a ladder only the user owns, once they confirm it, and goes to their list', async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await choose('Delete');

    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('Delete Tsalab?');
    expect(mockLeave).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Tsalab deleted')).toBeInTheDocument();
    expect(screen.getByText('Your ladders')).toBeInTheDocument();
    expect(mockLeave).toHaveBeenCalledWith(`/views/${VIEW_ID}`);
  });

  it('keeps the ladder when its owner cancels deleting it', async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await choose('Delete');
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(await screen.findByRole('button', { name: 'More actions' })).toBeEnabled();
    expect(mockLeave).not.toHaveBeenCalled();
  });

  it('leaves, not deletes, a ladder the user owns with others', async () => {
    mockDetail.mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    renderButton();

    await openMenu();
    expect(await screen.findByRole('menuitem', { name: 'Invite an owner…' })).toBeInTheDocument();
    expect(await screen.findByRole('menuitem', { name: 'Leave' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it("copies the ladder's link with its name, without what the address carries", async () => {
    const user = userEvent.setup();
    renderButton('?queue=flex');

    await user.click(await screen.findByRole('button', { name: 'Copy link' }));

    expect(await screen.findByText('Link copied')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/lol/${VIEW_ID}/tsalab`,
    );
  });

  it("offers someone else's ladder its link as a button, with no menu for it alone", async () => {
    renderButton();

    expect(await screen.findByRole('button', { name: 'Copy link' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();
  });

  it('keeps Copy link in the menu when its owners have more there', async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await openMenu();

    expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy link' })).not.toBeInTheDocument();
  });

  it("accepts an invitation to someone else's ladder, and then offers to invite others", async () => {
    mockDetail.mockImplementationOnce(forbidden).mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    mockCreate.mockResolvedValue({ id: 'op-accept' });
    renderButton('?queue=flex&invite=tok');

    const dialog = await screen.findByRole('dialog', { name: 'Invited to Tsalab' });
    expect(dialog).toHaveTextContent("You've been invited to be an owner of Tsalab.");
    await userEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(await screen.findByText("You're now an owner of Tsalab")).toBeInTheDocument();
    await openMenu();
    expect(await screen.findByRole('menuitem', { name: 'Invite an owner…' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(`At /lol/${VIEW_ID}?queue=flex`)).toBeInTheDocument();
    expect(mockCreate).toHaveBeenCalledWith({ token: 'tok' });
  });

  it('waits on Accept while the invitation is being accepted', async () => {
    mockCreate.mockImplementation(never);
    renderButton('?invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));

    const accept = screen.getByRole('button', { name: 'Accept' });
    expect(accept).toHaveAttribute('aria-disabled', 'true');
    expect(accept).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(accept);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('takes the invitation off the link when it is put off, and offers to follow', async () => {
    renderButton('?queue=flex&invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Not now' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Follow' })).toBeEnabled();
    expect(screen.getByText(`At /lol/${VIEW_ID}?queue=flex`)).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('sends a signed-out visitor to the login, and back to the invitation', async () => {
    auth = { accessToken: null, username: null };
    renderButton('?invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));

    expect(screen.getByText(`Login, then /lol/${VIEW_ID}?invite=tok`)).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('says when the invitation is no longer valid, and offers to follow instead', async () => {
    mockCreate.mockRejectedValue(new ApiError(404, 'x', 'INVITATION_NOT_VALID'));
    renderButton('?invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));

    expect(
      await screen.findByText(
        'This invitation has expired or was already used. Ask for a new one.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Follow' })).toBeEnabled();
    expect(screen.getByText(`At /lol/${VIEW_ID}`)).toBeInTheDocument();
  });

  it('keeps the invitation open when the user has to leave a ladder first', async () => {
    mockCreate.mockRejectedValue(new ApiError(400, 'x', 'TOO_MANY_VIEWS'));
    renderButton('?invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));

    expect(await screen.findByText(/maximum number of ladders/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept' })).toHaveAttribute(
      'aria-disabled',
      'false',
    );
    expect(screen.getByText(`At /lol/${VIEW_ID}?invite=tok`)).toBeInTheDocument();
  });

  it('takes the user to their ladders when the ladder was deleted as they accepted', async () => {
    mockCreate.mockResolvedValue({ id: 'op-accept' });
    mockOperation.mockResolvedValue({ id: 'op-accept', status: 'FAILED' });
    renderButton('?invite=tok');

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));

    expect(await screen.findByText('That ladder no longer exists.')).toBeInTheDocument();
    expect(screen.getByText('Your ladders')).toBeInTheDocument();
  });

  it('takes the invitation off the link of one of its own owners', async () => {
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton('?queue=flex&invite=tok');

    await openMenu();
    expect(await screen.findByRole('menuitem', { name: 'Invite an owner…' })).toBeInTheDocument();
    expect(await screen.findByText(`At /lol/${VIEW_ID}?queue=flex`)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("offers to join a guild's ladder, not to accept an invitation to it", async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    renderButton('?invite=tok');

    expect(await screen.findByRole('button', { name: 'Join' })).toBeEnabled();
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
    await waitFor(() => showsOnlyTheMenu());
    await openMenu();
    expect(await screen.findByRole('menuitem', { name: 'Leave' })).toBeInTheDocument();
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

    await choose('Leave');

    expect(await screen.findByText('You left Tsalab')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Join' })).toBeEnabled();
    expect(mockLeave).toHaveBeenCalledWith(`/views/${VIEW_ID}`);
  });

  it('asks the last owner to confirm, even if they became it after opening the page', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValueOnce({ owners: ['kakoshi', 'eric'] });
    mockDetail.mockResolvedValue({ owners: ['eric'] });
    renderButton();

    await choose('Leave');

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

    await choose('Leave');
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(await screen.findByRole('button', { name: 'More actions' })).toBeEnabled();
    expect(mockLeave).not.toHaveBeenCalled();
  });

  it('deletes nothing when an admin had already left the ladder elsewhere', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValueOnce({ owners: ['kakoshi', 'eric'] });
    mockDetail.mockResolvedValue({ owners: ['kakoshi'] });
    renderButton();

    await choose('Leave');

    expect(await screen.findByRole('button', { name: 'Join' })).toBeEnabled();
    expect(mockLeave).not.toHaveBeenCalled();
  });

  it('still offers to leave when it failed', async () => {
    mockData.mockResolvedValue({ viewName: 'Tsalab', group: GUILD, data: [] });
    mockDetail.mockResolvedValue({ owners: ['kakoshi', 'eric'] });
    mockOperation.mockResolvedValue({ id: 'op-leave', status: 'FAILED' });
    renderButton();

    await choose('Leave');

    expect(await screen.findByText(/Failed to leave ladder/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'More actions' })).toBeEnabled();
  });
});
