import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Plus } from 'lucide-react';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated, selectUsername } from '@/app/authSlice.ts';
import { GameSlug } from '@/shared/game/game.ts';
import { AccountMenu } from './account-menu.tsx';
import './app-bar.css';

/**
 * The site's own bar, under the games: who we are on the left; on the right, a new ladder and
 * who you are.
 */
export function AppBar({ game, children }: Readonly<{ game: GameSlug; children?: ReactNode }>) {
  const location = useLocation();
  const navigate = useNavigate();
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

      {children && <div className="app-bar-search">{children}</div>}

      {isAuthenticated && username ? (
        <div className="app-bar-actions">
          {/* The game's own list opens its create dialog, whichever page this is. */}
          <button
            type="button"
            className="app-bar-new"
            aria-label="New ladder"
            onClick={() => navigate(`/${game}`, { state: { create: true } })}
          >
            <Plus className="app-bar-new-icon" aria-hidden={true} />
            <span className="app-bar-new-label">New ladder</span>
          </button>
          <AccountMenu username={username} game={game} />
        </div>
      ) : (
        <Link to="/login" state={{ from: location.pathname }} className="app-bar-sign-in">
          <LogIn className="app-bar-sign-in-icon" aria-hidden={true} />
          Sign in
        </Link>
      )}
    </div>
  );
}
