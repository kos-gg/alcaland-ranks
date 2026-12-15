import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/app/authSlice.ts';
import { ToastProvider } from '@/shared/components/toaster/ToastProvider.tsx';
import { ViewsList } from './views-list.tsx';
import { View } from '@/features/views/model/view.ts';
import { SimpleView } from '@/features/views/api/view-types.ts';
import { Pagination } from '@/features/views/components/shared/pager.tsx';

const makeSimpleView = (id: string, name: string, owners = ['testuser']): SimpleView => ({
  id,
  name,
  owners,
  published: false,
  entitiesIds: [1, 2],
  game: 'WOW',
  featured: false,
  extraArguments: null,
});

const makeView = (
  id: string,
  name: string,
  status: View['status'] = 'synced',
  owners = ['testuser'],
): View => ({
  operationId: status === 'pending' ? id : null,
  simpleView: makeSimpleView(id, name, owners),
  status,
});

const makeStore = (username: string | null = 'testuser') =>
  configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        accessToken: username ? 'token' : null,
        refreshToken: null,
        username,
      },
    },
  });

const COPY = {
  members: 'Characters',
  emptyTitle: 'Start your first ladder',
  emptyText: 'Track the characters you play with.',
  signedOutTitle: "Track your group's Mythic+ climb",
  signedOutText: 'Build a ladder from your characters.',
};

const makePagination = (overrides: Partial<Pagination> = {}): Pagination => ({
  page: 1,
  pageCount: 1,
  startIndex: 0,
  count: 1,
  total: 1,
  goFirst: vi.fn(),
  goPrev: vi.fn(),
  goNext: vi.fn(),
  goLast: vi.fn(),
  ...overrides,
});

const renderList = (
  views: View[],
  options: {
    username?: string | null;
    isLoadingViews?: boolean;
    isAuthenticated?: boolean;
    pagination?: Pagination;
  } = {},
) => {
  const {
    username = 'testuser',
    isLoadingViews = false,
    isAuthenticated = true,
    pagination = makePagination(),
  } = options;
  const onViewClick = vi.fn();
  const onCreateView = vi.fn();
  const onDeleteView = vi.fn();
  const onUnfollow = vi.fn();

  const result = render(
    <Provider store={makeStore(username)}>
      <ToastProvider>
        <ViewsList
          views={views}
          isAuthenticated={isAuthenticated}
          copy={COPY}
          isLoadingViews={isLoadingViews}
          deletingViewId={null}
          onViewClick={onViewClick}
          onCreateView={onCreateView}
          onDeleteView={onDeleteView}
          onUnfollow={onUnfollow}
          pagination={pagination}
        />
      </ToastProvider>
    </Provider>,
  );

  return { ...result, onViewClick, onCreateView, onDeleteView, onUnfollow, pagination };
};

describe('ViewsList', () => {
  describe('empty state', () => {
    it('invites you to create one when you have no ladders of your own', () => {
      renderList([]);
      expect(screen.getByText('Start your first ladder')).toBeInTheDocument();
      expect(screen.getByText('Create your first ladder')).toBeInTheDocument();
    });

    it('invites a signed-out visitor to sign in instead', async () => {
      const { onCreateView } = renderList([], { isAuthenticated: false });

      expect(screen.getByText("Track your group's Mythic+ climb")).toBeInTheDocument();
      expect(screen.queryByText('Create your first ladder')).not.toBeInTheDocument();

      await userEvent.click(screen.getByText('Sign in to get started'));
      expect(onCreateView).toHaveBeenCalledOnce();
    });

    it('renders nothing while loading with empty views', () => {
      const { container } = renderList([], { isLoadingViews: true });
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('view rows', () => {
    it('calls onViewClick with the view id when a row is clicked', async () => {
      const { onViewClick } = renderList([makeView('v1', 'My Ladder')]);
      await userEvent.click(screen.getByText('My Ladder'));
      expect(onViewClick).toHaveBeenCalledWith('v1');
    });

    it('displays character count', () => {
      renderList([makeView('v1', 'My Ladder')]);
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('Characters')).toBeInTheDocument();
    });

    it('keeps the delete control outside the row button', () => {
      renderList([makeView('v1', 'My Ladder')]);
      const row = screen.getByRole('button', { name: /My Ladder/ });
      expect(row.querySelector('button')).toBeNull();
    });
  });

  describe('pending views', () => {
    it('shows syncing message for pending views', () => {
      renderList([makeView('', 'Pending', 'pending')]);
      expect(screen.getByText('Synchronizing with server...')).toBeInTheDocument();
    });

    it('does not call onViewClick when clicking a pending view', async () => {
      const { onViewClick } = renderList([makeView('', 'Pending', 'pending')]);
      await userEvent.click(screen.getByText('Pending'));
      expect(onViewClick).not.toHaveBeenCalled();
    });
  });

  describe('incomplete views', () => {
    it('stays clickable', async () => {
      const { onViewClick } = renderList([makeView('v1', 'Guild Ladder', 'incomplete')]);
      await userEvent.click(screen.getByText('Guild Ladder'));
      expect(onViewClick).toHaveBeenCalledWith('v1');
    });

    it('explains the still-syncing state when the warning is clicked', async () => {
      const { onViewClick } = renderList([makeView('v1', 'Guild Ladder', 'incomplete')]);
      await userEvent.click(screen.getByRole('button', { name: 'Still syncing' }));
      expect(screen.getByRole('status')).toHaveTextContent('Guild Ladder is still syncing');
      expect(onViewClick).not.toHaveBeenCalled();
    });

    it('shows no warning on a synced view', () => {
      renderList([makeView('v1', 'My Ladder')]);
      expect(screen.queryByRole('button', { name: 'Still syncing' })).not.toBeInTheDocument();
    });
  });

  describe('followed views', () => {
    const followed = (id: string, name: string, status: View['status'] = 'synced'): View => ({
      ...makeView(id, name, status, ['kakoshi']),
      isFollowed: true,
    });

    it('tags only the ladders that are followed', () => {
      renderList([makeView('v1', 'My Ladder'), followed('v2', '12p')]);

      expect(screen.getByRole('button', { name: '12p Following kakoshi 2' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'My Ladder testuser 2' })).toBeInTheDocument();
    });

    it('unfollows a ladder without opening it', async () => {
      const { onUnfollow, onViewClick } = renderList([followed('v2', '12p')]);

      await userEvent.click(screen.getByRole('button', { name: 'Unfollow ladder' }));

      expect(onUnfollow).toHaveBeenCalledWith('v2');
      expect(onViewClick).not.toHaveBeenCalled();
    });

    it('says which ladder is being unfollowed, and no other can be meanwhile', () => {
      renderList([followed('v2', '12p', 'unfollowing'), followed('v3', 'Rivals')]);

      expect(screen.getByRole('button', { name: /12p.*Unfollowing/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Unfollow ladder' })).toBeDisabled();
    });
  });

  describe('delete button', () => {
    it('shows delete button for owned views', () => {
      renderList([makeView('v1', 'My Ladder', 'synced')], {
        username: 'testuser',
      });
      expect(screen.getByTitle('Delete view')).toBeInTheDocument();
    });

    it('does not show delete button for views owned by others', () => {
      renderList([makeView('v1', 'Other Ladder', 'synced', ['otherown'])], {
        username: 'testuser',
      });
      expect(screen.queryByTitle('Delete view')).not.toBeInTheDocument();
    });

    it('calls onDeleteView when delete button is clicked', async () => {
      const { onDeleteView } = renderList([makeView('v1', 'My Ladder')]);
      await userEvent.click(screen.getByTitle('Delete view'));
      expect(onDeleteView).toHaveBeenCalledWith('v1');
    });

    it('disables delete when another view is syncing', () => {
      renderList([makeView('', 'Pending', 'pending'), makeView('v2', 'My Ladder', 'synced')]);
      expect(screen.getByTitle('Cannot delete while syncing')).toBeDisabled();
    });
  });

  describe('a guild ladder', () => {
    const guildView = (
      status: View['status'] = 'synced',
      owners = ['sanxei', 'testuser'],
    ): View => {
      const view = makeView('v1', 'Method', status, owners);
      view.simpleView.extraArguments = { type: 'wow', isGuild: true };
      return view;
    };

    it('names who created it and counts the other owners', () => {
      renderList([guildView('synced', ['sanxei', 'eric', 'testuser'])]);
      expect(screen.getByTitle('sanxei, eric, testuser')).toHaveTextContent('sanxei +2');
    });

    it('is left rather than deleted, by any of its owners', async () => {
      const { onDeleteView } = renderList([guildView()]);
      expect(screen.queryByTitle('Delete view')).not.toBeInTheDocument();

      await userEvent.click(screen.getByTitle('Leave ladder'));
      expect(onDeleteView).toHaveBeenCalledWith('v1');
    });

    it('says it is leaving while the operation runs', () => {
      renderList([guildView('deleting')]);
      expect(screen.getByText('Leaving...')).toBeInTheDocument();
    });
  });

  describe('a ladder of several owners', () => {
    it('is left rather than deleted, and deleted by its only owner', () => {
      renderList([
        makeView('v1', 'Squad', 'synced', ['kakoshi', 'testuser']),
        makeView('v2', 'Mine'),
      ]);

      expect(screen.getAllByTitle('Leave ladder')).toHaveLength(1);
      expect(screen.getAllByTitle('Delete view')).toHaveLength(1);
    });

    it('says it is leaving while the operation runs', () => {
      renderList([makeView('v1', 'Squad', 'deleting', ['kakoshi', 'testuser'])]);
      expect(screen.getByText('Leaving...')).toBeInTheDocument();
    });
  });

  describe('paging', () => {
    it('shows no pager when the server returned everything on one page', () => {
      renderList([makeView('v1', 'My Ladder')], {
        pagination: makePagination({ total: 1, pageCount: 1 }),
      });

      expect(screen.queryByRole('navigation', { name: /pages$/i })).not.toBeInTheDocument();
    });

    it('states which ladders are on screen', () => {
      renderList([makeView('v1', 'My Ladder')], {
        pagination: makePagination({ page: 2, pageCount: 5, startIndex: 10, count: 1, total: 45 }),
      });

      expect(screen.getByText('11–11 of 45')).toBeInTheDocument();
    });

    it('counts only what the server sent, not ladders still being created', () => {
      renderList([makeView('v1', 'My Ladder'), makeView('v2', 'Brand New Ladder', 'pending')], {
        pagination: makePagination({ page: 1, pageCount: 5, count: 1, total: 45 }),
      });

      expect(screen.getByText('1–1 of 45')).toBeInTheDocument();
    });

    it('asks for the next page', async () => {
      const { pagination } = renderList([makeView('v1', 'My Ladder')], {
        pagination: makePagination({ page: 1, pageCount: 5, total: 45 }),
      });

      await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

      expect(pagination.goNext).toHaveBeenCalledOnce();
    });
  });
});
