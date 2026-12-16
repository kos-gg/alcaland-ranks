import { Link, useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated, selectUsername } from '@/app/authSlice.ts';
import { useGame } from '@/shared/game/game.ts';
import { AccountMenu } from './account-menu.tsx';
import './app-bar.css';

/** The site's own bar, under the games: who we are on the left, who you are on the right. */
export function AppBar() {
  const game = useGame();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const username = useAppSelector(selectUsername);

  return (
    <div className="app-bar">
      <Link to={`/${game}`} className="app-bar-brand">
        <svg className="app-bar-mark" viewBox="0 0 24 24" aria-hidden={true}>
          <rect x="3" y="13" width="4.5" height="8" rx="1" />
          <rect x="9.75" y="8" width="4.5" height="13" rx="1" />
          <rect x="16.5" y="3" width="4.5" height="18" rx="1" />
        </svg>
        <span className="app-bar-name">Alcaland Ranks</span>
      </Link>

      {isAuthenticated && username ? (
        <AccountMenu username={username} />
      ) : (
        <Link to="/login" state={{ from: location.pathname }} className="app-bar-sign-in">
          <LogIn className="app-bar-sign-in-icon" aria-hidden={true} />
          Sign in
        </Link>
      )}
    </div>
  );
}
