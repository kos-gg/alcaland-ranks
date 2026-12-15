import { ComponentType, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { fetchCurrentOwners, viewKeys } from '@/features/views/api/viewQueries.ts';
import { Plus, User, LogOut, X, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated, selectUsername } from '@/app/authSlice.ts';
import { logout } from '@/features/auth/authApi.ts';
import { useViewsData } from '@/features/views/hooks/useViewsData.ts';
import { useGame } from '@/shared/game/game.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { useFollowedViews } from '@/features/views/hooks/useFollowedViews.ts';
import { View, withFollowed } from '@/features/views/model/view.ts';
import { ViewResponse } from '@/features/views/api/view-types.ts';
import { LeaveLadderDialog } from '@/features/views/components/shared/leave-ladder-dialog.tsx';
import { LadderListCopy, ViewsList } from './views-list.tsx';
import './views-page.css';

export interface CreateDialogProps {
  onClose: () => void;
  onCreateView: (view: View) => void;
}

interface ViewsPageProps {
  mark: string;
  title: string;
  subtitle?: { label: string; value: string };
  copy: LadderListCopy;
  CreateDialog: ComponentType<CreateDialogProps>;
}

export function ViewsPage({ mark, title, subtitle, copy, CreateDialog }: Readonly<ViewsPageProps>) {
  const navigate = useNavigate();
  const location = useLocation();
  const game = useGame();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const username = useAppSelector(selectUsername);

  const queryClient = useQueryClient();
  const { showError } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [viewToLeave, setViewToLeave] = useState<View | null>(null);

  const {
    ownViews,
    isLoadingOwn,
    ownPagination: pagination,
    createView,
    deleteView,
    deletingViewId,
    createError,
    clearCreateError,
  } = useViewsData(isAuthenticated, game);

  const {
    followedViews,
    isLoading: isLoadingFollowed,
    unfollow,
    unfollowingId,
  } = useFollowedViews(game);

  // Both or nothing, so the rows don't move once they are in sight.
  const isLoadingViews = isLoadingOwn || isLoadingFollowed;
  const views = isLoadingViews
    ? []
    : withFollowed(ownViews, followedViews ?? [], unfollowingId, pagination.pageCount);

  const isSyncing = views.some((v) => v.status === 'pending');

  const requireAuth = (action: () => void) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    action();
  };

  const handleViewClick = (viewId: string) => {
    const view = views.find((v) => v.simpleView.id === viewId);
    if (view) queryClient.setQueryData<ViewResponse>(viewKeys.detail(viewId), view.simpleView);
    navigate(`/${game}/${viewId}`);
  };

  const handleCreateClick = () => requireAuth(() => setIsCreateDialogOpen(true));

  /** Leaving a guild ladder goes by its owners now: the list may be older than that. */
  const leaveView = async (view: View) => {
    const { id } = view.simpleView;
    let owners: string[];
    try {
      owners = await fetchCurrentOwners(queryClient, id);
    } catch (err) {
      const isNoLongerOwner = err instanceof ApiError && err.statusCode === 403;
      if (!isNoLongerOwner) showError('Failed to leave ladder — please try again');
      owners = [];
    }
    // An admin who is no longer an owner must not go on: for them it deletes the ladder.
    if (!username || !owners.includes(username)) {
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
    } else if (owners.length === 1) setViewToLeave(view);
    else deleteView(id);
  };

  const handleDeleteView = (viewId: string) =>
    requireAuth(() => {
      const view = views.find((v) => v.simpleView.id === viewId);
      if (view?.simpleView.extraArguments?.isGuild) leaveView(view);
      else deleteView(viewId);
    });

  const handleLogout = async () => {
    await logout();
    queryClient.removeQueries({ queryKey: viewKeys.ownList() });
    queryClient.removeQueries({ queryKey: viewKeys.followed() });
    navigate(`/${game}`);
  };

  return (
    <div className="page">
      <div className="page-inner">
        <header className="masthead">
          <div className="masthead-brand">
            <img src={mark} alt="" aria-hidden={true} className="masthead-mark" />
            <div className="masthead-lines">
              <h1 className="masthead-title">{title}</h1>
              {subtitle && (
                <p className="masthead-season">
                  <span className="eyebrow">{subtitle.label}</span>
                  <span className="masthead-season-name">{subtitle.value}</span>
                </p>
              )}
            </div>
          </div>

          <div className="masthead-actions">
            <button
              onClick={handleCreateClick}
              className="create-view-btn"
              disabled={isSyncing}
              title={isSyncing ? 'Wait for sync to complete' : undefined}
            >
              <Plus className="icon-lg" />
              <span className="create-view-btn-label">Ladder</span>
            </button>

            {isAuthenticated && username && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="user-menu-btn" aria-label={`Account: ${username}`}>
                    <User className="user-menu-icon" />
                    <ChevronDown className="user-menu-chevron" aria-hidden={true} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuContent
                    className="user-menu-content"
                    align="end"
                    sideOffset={6}
                    collisionPadding={12}
                  >
                    <DropdownMenuLabel className="user-menu-identity">
                      <span className="eyebrow">Signed in as</span>
                      <span className="user-menu-identity-name">{username}</span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="user-menu-separator" />
                    <DropdownMenuItem
                      className="user-menu-item user-menu-item--danger"
                      onSelect={handleLogout}
                    >
                      <LogOut className="user-menu-item-icon" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenuPortal>
              </DropdownMenu>
            )}
          </div>
        </header>

        {createError && (
          <div className="create-error-banner" role="alert">
            <span>{createError}</span>
            <button
              className="create-error-dismiss"
              onClick={clearCreateError}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <ViewsList
          views={views}
          isAuthenticated={isAuthenticated}
          copy={copy}
          isLoadingViews={isLoadingViews}
          deletingViewId={deletingViewId}
          onViewClick={handleViewClick}
          onCreateView={handleCreateClick}
          onDeleteView={handleDeleteView}
          onUnfollow={unfollow}
          pagination={pagination}
        />
      </div>

      {isCreateDialogOpen && (
        <CreateDialog onClose={() => setIsCreateDialogOpen(false)} onCreateView={createView} />
      )}

      {viewToLeave && (
        <LeaveLadderDialog
          name={viewToLeave.simpleView.name}
          onConfirm={() => {
            setViewToLeave(null);
            deleteView(viewToLeave.simpleView.id);
          }}
          onClose={() => setViewToLeave(null)}
        />
      )}
    </div>
  );
}
