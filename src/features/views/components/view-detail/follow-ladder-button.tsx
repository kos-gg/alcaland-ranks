import { Loader2, Star } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useGame } from '@/shared/game/game.ts';
import { useFollowedViews } from '@/features/views/hooks/useFollowedViews.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import './follow-ladder-button.css';

interface FollowLadderButtonProps {
  viewId: string | undefined;
}

/** Follows or unfollows someone else's ladder. Not there until it is known to be one. */
export function FollowLadderButton({ viewId }: Readonly<FollowLadderButtonProps>) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { view, isSomeoneElses } = useView(viewId);
  const { followedViews, follow, unfollow, isFollowing, unfollowingId } =
    useFollowedViews(useGame());

  if (!viewId) return null;

  if (!isAuthenticated) {
    const from = location.pathname + location.search;
    return (
      <button
        className="header-follow-button"
        onClick={() => navigate('/login', { state: { from } })}
        title="Sign in to follow this ladder"
      >
        <Star className="header-icon" />
        <span className="header-button-text">Follow</span>
      </button>
    );
  }

  if (!isSomeoneElses || !followedViews || view?.extraArguments?.isGuild) return null;

  const isUnfollowing = unfollowingId !== null;
  const isSaving = isFollowing || isUnfollowing;
  // Already as the user left it while it is being saved.
  const isFollowed = isFollowing || (!isUnfollowing && followedViews.some((v) => v.id === viewId));

  return (
    <button
      className="header-follow-button"
      onClick={() => (isFollowed ? unfollow(viewId) : follow(viewId))}
      disabled={isSaving}
      aria-busy={isSaving}
      title={isFollowed ? 'Unfollow this ladder' : 'Keep this ladder in your list'}
    >
      <Star className={`header-icon${isFollowed ? ' header-icon--followed' : ''}`} />
      <span className="header-button-text">{isFollowed ? 'Following' : 'Follow'}</span>
      {isSaving && <Loader2 className="header-icon spin" aria-hidden={true} />}
    </button>
  );
}
