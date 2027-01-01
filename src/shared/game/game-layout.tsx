import { ReactNode, useLayoutEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { GameSwitcher } from '@/shared/components/game-switcher.tsx';
import { AppBar } from '@/shared/components/app-bar.tsx';
import { LadderNotFoundDialog } from '@/features/views/components/shared/ladder-not-found-dialog.tsx';
import { GameContext, GameSlug } from './game.ts';

export function GameLayout({ game, search }: { game: GameSlug; search?: ReactNode }) {
  // On <html>, not a wrapper div, so a game's theme also reaches the dialogs Radix
  // portals into <body>. Layout effect, so switching games never paints a frame
  // in the previous game's colours.
  useLayoutEffect(() => {
    document.documentElement.dataset.game = game;
    return () => {
      delete document.documentElement.dataset.game;
    };
  }, [game]);

  return (
    <GameContext.Provider value={game}>
      <header>
        <GameSwitcher currentGame={game} />
        <AppBar game={game}>{search}</AppBar>
      </header>
      <Outlet />
      <LadderNotFoundDialog />
    </GameContext.Provider>
  );
}
