import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.ts';
import { selectUsername } from '@/app/authSlice.ts';
import { AppBar } from '@/shared/components/app-bar.tsx';
import { GameSwitcher } from '@/shared/components/game-switcher.tsx';
import { DEFAULT_GAME, GameSlug } from '@/shared/game/game.ts';
import { AccountHeader } from './AccountHeader.tsx';
import { AccountLadders } from './AccountLadders.tsx';
import { AccountSignIn } from './AccountSignIn.tsx';
import './AccountPage.css';

export const AccountPage = () => {
  const username = useAppSelector(selectUsername);
  const { pathname, state } = useLocation();
  const { cameFrom = DEFAULT_GAME } = (state as { cameFrom?: GameSlug } | null) ?? {};

  if (username === null) return <Navigate to="/login" state={{ from: pathname }} replace />;

  return (
    <>
      <header>
        <GameSwitcher currentGame={null} />
        <AppBar game={cameFrom} />
      </header>
      <div className="page">
        <div className="account-page">
          <AccountHeader username={username} />
          <AccountSignIn username={username} />
          <AccountLadders username={username} />
        </div>
      </div>
    </>
  );
};
