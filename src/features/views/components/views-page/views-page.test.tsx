import { useState, useEffect, ComponentProps } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { ViewsPage } from './views-page.tsx';
import { GameContext } from '@/shared/game/game.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import authReducer from '@/app/authSlice.ts';
import { MockViewsList, MockCreateView, makeSimpleView } from '@/app/App.mocks.tsx';

// ---------------------------------------------------------------------------
// Hoisted mocks
// ---------------------------------------------------------------------------
const fetchMocks = vi.hoisted(() => ({
  serviceGet: vi.fn(),
  userRequest: vi.fn(),
  userRequestVoid: vi.fn(),
}));

const navState = vi.hoisted(() => {
  let path = '/';
  const listeners: (() => void)[] = [];

  return {
    get path() {
      return path;
    },
    navigate(to: string) {
      path = to;
      listeners.slice().forEach((l) => l());
    },
    reset() {
      path = '/';
    },
    subscribe(l: () => void) {
      listeners.push(l);
      return () => {
        const i = listeners.indexOf(l);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
  };
});

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------
vi.mock('react-router-dom', () => ({
  useNavigate: () => (to: string) => navState.navigate(to),
  useLocation: () => ({ pathname: navState.path, state: null }),
}));

vi.mock('@/shared/api/httpClient.ts', () => fetchMocks);

vi.mock('@/features/views/components/views-page/views-list.tsx', () => ({
  ViewsList: (props: Parameters<typeof MockViewsList>[0]) => <MockViewsList {...props} />,
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const createStore = (authenticated = true, username: string | null = null) =>
  configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: authenticated
        ? {
            accessToken: 'test-token',
            refreshToken: 'test-refresh',
            username,
          }
        : { accessToken: null, refreshToken: null, username: null },
    },
  });

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity, gcTime: 0 },
    },
  });

const renderViewsPage = (
  authenticated = true,
  username: string | null = null,
  props: Partial<ComponentProps<typeof ViewsPage>> = {},
) => {
  const store = createStore(authenticated, username);
  const testQueryClient = createTestQueryClient();

  function Wrapper() {
    const [, tick] = useState(0);
    useEffect(() => navState.subscribe(() => tick((n) => n + 1)), []);
    return (
      <ViewsPage
        mark=""
        title="Ladder tracker"
        copy={{
          members: 'Characters',
          emptyTitle: 'Start your first ladder',
          emptyText: '',
          signedOutTitle: 'Sign in',
          signedOutText: '',
        }}
        CreateDialog={MockCreateView}
        {...props}
      />
    );
  }

  render(
    <Provider store={store}>
      <QueryClientProvider client={testQueryClient}>
        <ToastProvider>
          <GameContext.Provider value="wow">
            <Wrapper />
          </GameContext.Provider>
        </ToastProvider>
      </QueryClientProvider>
    </Provider>,
  );
  return testQueryClient;
};

// Own views use userRequest.
const renderWithViews = async (views = [makeSimpleView('v1', 'My View')]) => {
  fetchMocks.userRequest.mockResolvedValue({ records: views });
  const queryClient = renderViewsPage();
  await waitFor(() => screen.getByTestId(`view-item-${views[0].id}`));
  return queryClient;
};

describe('ViewsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    navState.reset();
    fetchMocks.serviceGet.mockResolvedValue({ records: [] });
    fetchMocks.userRequest.mockResolvedValue({ records: [] });
    fetchMocks.userRequestVoid.mockResolvedValue(undefined);
  });

  afterEach(() => vi.unstubAllEnvs());

  describe('fetching views on mount', () => {
    it('fetches no views when unauthenticated', async () => {
      renderViewsPage(false);
      await waitFor(() => screen.getByTestId('views-list'));
      expect(fetchMocks.userRequest).not.toHaveBeenCalled();
      expect(fetchMocks.serviceGet).not.toHaveBeenCalledWith(expect.stringContaining('/views?'));
    });
  });

  describe('Create View dialog', () => {
    it('opens the create dialog when triggered from ViewsList', async () => {
      renderViewsPage();
      await waitFor(() => screen.getByTestId('list-create-btn'));

      await userEvent.click(screen.getByTestId('list-create-btn'));

      expect(screen.getByTestId('create-view-dialog')).toBeInTheDocument();
    });

    it('redirects unauthenticated users to login when clicking create', async () => {
      renderViewsPage(false);
      await waitFor(() => screen.getByTestId('list-create-btn'));

      await userEvent.click(screen.getByTestId('list-create-btn'));

      expect(navState.path).toBe('/login');
    });
  });

  describe("the game's own empty state", () => {
    const EmptyState = ({ onCreate }: { onCreate: (start?: string) => void }) => (
      <button onClick={() => onCreate('guild')}>Add your guild</button>
    );
    const CreateDialog = ({ start }: { start?: string }) => (
      <div role="dialog">Started as {start}</div>
    );

    it('greets a signed-in user with no ladder', async () => {
      renderViewsPage(true, null, { EmptyState });

      expect(await screen.findByRole('button', { name: 'Add your guild' })).toBeInTheDocument();
      expect(screen.queryByTestId('views-list')).not.toBeInTheDocument();
    });

    it('gives way to the list once they have a ladder', async () => {
      fetchMocks.userRequest.mockResolvedValue({ records: [makeSimpleView('v1', 'My View')] });
      renderViewsPage(true, null, { EmptyState });

      expect(await screen.findByTestId('view-item-v1')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Add your guild' })).not.toBeInTheDocument();
    });

    it('opens the create dialog started as it asks', async () => {
      renderViewsPage(true, null, { EmptyState, CreateDialog });

      await userEvent.click(await screen.findByRole('button', { name: 'Add your guild' }));

      expect(screen.getByRole('dialog')).toHaveTextContent('Started as guild');
    });
  });

  describe('leaving a guild ladder', () => {
    const guild = {
      ...makeSimpleView('v1', 'Tsalab'),
      owners: ['kakoshi', 'eric'],
      extraArguments: { type: 'wow' as const, isGuild: true },
    };

    const renderGuild = async (ownersNow: () => Promise<unknown>) => {
      fetchMocks.userRequest.mockImplementation((method: string, path: string) => {
        if (method === 'DELETE') return Promise.resolve({ id: 'op-leave' });
        if (path === '/views/v1') return ownersNow();
        return Promise.resolve({ records: [guild] });
      });
      fetchMocks.serviceGet.mockResolvedValue({ id: 'op-leave', status: 'COMPLETED' });
      renderViewsPage(true, 'eric');
      await userEvent.click(await screen.findByText('Delete Tsalab'));
    };

    const left = () => fetchMocks.userRequest.mock.calls.some(([method]) => method === 'DELETE');

    it('leaves it when it still has other owners', async () => {
      await renderGuild(() => Promise.resolve({ ...guild }));

      await waitFor(() => expect(left()).toBe(true));
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('asks first when the others have left since the list was loaded', async () => {
      await renderGuild(() => Promise.resolve({ ...guild, owners: ['eric'] }));

      expect(await screen.findByRole('alertdialog')).toHaveTextContent('Leave Tsalab?');
      expect(left()).toBe(false);
    });

    it('deletes nothing when the user had already left it elsewhere', async () => {
      await renderGuild(() => Promise.reject(new ApiError(403, 'x', 'FORBIDDEN')));

      await waitFor(() => expect(fetchMocks.userRequest).toHaveBeenCalledWith('GET', '/views/v1'));
      expect(left()).toBe(false);
      expect(screen.queryByText(/Failed/)).not.toBeInTheDocument();
    });

    it('deletes nothing for an admin who is no longer one of its owners', async () => {
      await renderGuild(() => Promise.resolve({ ...guild, owners: ['kakoshi'] }));

      await waitFor(() => expect(fetchMocks.userRequest).toHaveBeenCalledWith('GET', '/views/v1'));
      expect(left()).toBe(false);
    });
  });

  it('asks first when the other owners of a ladder have left since the list was loaded', async () => {
    const squad = { ...makeSimpleView('v1', 'Squad'), owners: ['kakoshi', 'eric'] };
    fetchMocks.userRequest.mockImplementation((_method: string, path: string) =>
      path === '/views/v1'
        ? Promise.resolve({ ...squad, owners: ['eric'] })
        : Promise.resolve({ records: [squad] }),
    );
    renderViewsPage(true, 'eric');

    await userEvent.click(await screen.findByText('Delete Squad'));

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Leave Squad?');
  });

  it('deletes a ladder of one owner once they confirm it', async () => {
    fetchMocks.userRequest.mockImplementation((method: string) =>
      method === 'DELETE'
        ? Promise.resolve({ id: 'op-delete' })
        : Promise.resolve({ records: [makeSimpleView('v1', 'Mine')] }),
    );
    fetchMocks.serviceGet.mockResolvedValue({ id: 'op-delete', status: 'COMPLETED' });
    renderViewsPage(true, 'testuser');

    await userEvent.click(await screen.findByText('Delete Mine'));

    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('Delete Mine?');
    expect(fetchMocks.userRequest).not.toHaveBeenCalledWith('DELETE', '/views/v1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(fetchMocks.userRequest).toHaveBeenCalledWith('DELETE', '/views/v1'));
    expect(fetchMocks.userRequest).not.toHaveBeenCalledWith('GET', '/views/v1');
  });

  it('keeps a ladder of one owner when they cancel deleting it', async () => {
    fetchMocks.userRequest.mockResolvedValue({ records: [makeSimpleView('v1', 'Mine')] });
    renderViewsPage(true, 'testuser');

    await userEvent.click(await screen.findByText('Delete Mine'));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(fetchMocks.userRequest).not.toHaveBeenCalledWith('DELETE', '/views/v1');
  });

  describe('handleViewClick', () => {
    it('navigates to the view detail screen', async () => {
      await renderWithViews();
      await userEvent.click(screen.getByTestId('open-v1'));

      expect(navState.path).toBe('/wow/v1');
    });

    it('caches the opened view, so the detail knows its owner without fetching it', async () => {
      const view = makeSimpleView('v1', 'My View');
      const queryClient = await renderWithViews([view]);
      const setQueryData = vi.spyOn(queryClient, 'setQueryData');
      await userEvent.click(screen.getByTestId('open-v1'));

      expect(setQueryData).toHaveBeenCalledWith(viewKeys.detail('v1'), view);
    });
  });
});
