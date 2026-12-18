import { CircleCheck, CirclePlus } from 'lucide-react';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useRequireLogin } from '@/features/auth/useRequireLogin.ts';
import { useGame } from '@/shared/game/game.ts';
import { useFollowedViews } from '@/features/views/hooks/useFollowedViews.ts';
import { HeaderButton } from './header-button.tsx';
import './follow-ladder-button.css';

interface FollowLadderButtonProps {
  viewId: string;
}

/** Follows or unfollows a ladder. Not there until it is known whether it is followed. */
export function FollowLadderButton({ viewId }: Readonly<FollowLadderButtonProps>) {
  const requireLogin = useRequireLogin();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { followedViews, follow, unfollow, isFollowing, unfollowingId } =
    useFollowedViews(useGame());

  if (isAuthenticated && !followedViews) return null;

  const isUnfollowing = unfollowingId !== null;
  const isSaving = isFollowing || isUnfollowing;
  // Already as the user left it while it is being saved.
  const isFollowed =
    isFollowing || (!isUnfollowing && !!followedViews?.some((v) => v.id === viewId));

  return (
    <HeaderButton
      label={isFollowed ? 'Following' : 'Follow'}
      onClick={() => requireLogin(() => (isFollowed ? unfollow(viewId) : follow(viewId)))}
      isBusy={isSaving}
      pressed={isFollowed}
    >
      {isFollowed ? (
        <CircleCheck className="header-icon header-icon--followed" />
      ) : (
        <CirclePlus className="header-icon" />
      )}
    </HeaderButton>
  );
}
