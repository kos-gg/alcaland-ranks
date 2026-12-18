import { ComponentType, ReactNode, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { fetchCurrentOwners, viewKeys } from '@/features/views/api/viewQueries.ts';
import { whenLeaving } from '@/features/views/model/leaving.ts';
import { X } from 'lucide-react';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated, selectUsername } from '@/app/authSlice.ts';
import { useViewsData } from '@/features/views/hooks/useViewsData.ts';
import { useGame } from '@/shared/game/game.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { useFollowedViews } from '@/features/views/hooks/useFollowedViews.ts';
import { isShared, View, withFollowed } from '@/features/views/model/view.ts';
import { SimpleView, ViewResponse } from '@/features/views/api/view-types.ts';
import { DeleteLadderDialog } from '@/features/views/components/shared/delete-ladder-dialog.tsx';
import { LeaveLadderDialog } from '@/features/views/components/shared/leave-ladder-dialog.tsx';
import { LadderListCopy, ViewsList } from './views-list.tsx';
import './views-page.css';

export interface CreateDialogProps {
  onClose: () => void;
  onCreateView: (view: View) => void;
  /** How the dialog starts, when the game's empty state asked for one of its ways to start. */
  start?: string;
}

export interface EmptyStateProps {
  /** Opens the game's create dialog, started as the game says. */
  onCreate: (start?: string) => void;
}

interface ViewsPageProps {
  mark: string;
  title: string;
  subtitle?: { label: string; value: string };
  copy: LadderListCopy;
  CreateDialog: ComponentType<CreateDialogProps>;
  /** What a signed-in user with no ladder sees; a common one, if the game has none. */
  EmptyState?: ComponentType<EmptyStateProps>;
  /** What the game marks a ladder with beside its name in the list, such as WoW Classic's mode. */
  tagOf?: (view: SimpleView) => ReactNode;
}

export function ViewsPage({
  mark,
  title,
  subtitle,
  copy,
  CreateDialog,
  EmptyState,
  tagOf,
}: Readonly<ViewsPageProps>) {
  const navigate = useNavigate();
  const location = useLocation();
  const game = useGame();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const username = useAppSelector(selectUsername);

  const queryClient = useQueryClient();
  const { showError, showInfo } = useToast();
  /** The create dialog, while open, and how it starts. */
  const [createDialog, setCreateDialog] = useState<{ start?: string } | null>(null);
  const [viewToLeave, setViewToLeave] = useState<View | null>(null);
  const [viewToDelete, setViewToDelete] = useState<View | null>(null);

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

  const handleCreateClick = (start?: string) => requireAuth(() => setCreateDialog({ start }));

  // "New ladder", in the site's bar, comes here from any page of the game to open the dialog.
  // The request is taken off the history entry, so going back here doesn't open it again.
  const isCreateRequested = (location.state as { create?: boolean } | null)?.create === true;
  useEffect(() => {
    if (!isCreateRequested) return;
    navigate(location.pathname, { replace: true, state: null });
    if (isSyncing) showInfo('Wait for the ladder being created to finish');
    else setCreateDialog({});
  }, [isCreateRequested, isSyncing, location.pathname, navigate, showInfo]);

  /** Leaving a ladder goes by its owners now: the list may be older than that. */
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
    const leaving = whenLeaving(owners, username);
    if (leaving === 'not-an-owner') {
      queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
    } else if (leaving === 'last-owner') setViewToLeave(view);
    else deleteView(id);
  };

  const handleDeleteView = (viewId: string) =>
    requireAuth(() => {
      const view = views.find((v) => v.simpleView.id === viewId);
      if (!view) return;
      if (isShared(view.simpleView)) leaveView(view);
      else setViewToDelete(view);
    });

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

        {isAuthenticated && !isLoadingViews && views.length === 0 && EmptyState ? (
          <EmptyState onCreate={handleCreateClick} />
        ) : (
          <ViewsList
            views={views}
            isAuthenticated={isAuthenticated}
            copy={copy}
            tagOf={tagOf}
            isLoadingViews={isLoadingViews}
            deletingViewId={deletingViewId}
            onViewClick={handleViewClick}
            onCreateView={() => handleCreateClick()}
            onDeleteView={handleDeleteView}
            onUnfollow={unfollow}
            pagination={pagination}
          />
        )}
      </div>

      {createDialog && (
        <CreateDialog
          start={createDialog.start}
          onClose={() => setCreateDialog(null)}
          onCreateView={createView}
        />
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

      {viewToDelete && (
        <DeleteLadderDialog
          name={viewToDelete.simpleView.name}
          onConfirm={() => {
            setViewToDelete(null);
            deleteView(viewToDelete.simpleView.id);
          }}
          onClose={() => setViewToDelete(null)}
        />
      )}
    </div>
  );
}
