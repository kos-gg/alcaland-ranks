import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gameSlugOf, useGame } from '@/shared/game/game.ts';
import { viewPath } from '@/features/views/model/view-path.ts';

export function useLadderInOtherGame(
  viewId: string | undefined,
  viewName: string,
  ladderGame: string | undefined,
): boolean {
  const game = useGame();
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const otherGame = ladderGame === undefined ? undefined : gameSlugOf(ladderGame);
  const path =
    viewId && otherGame && otherGame !== game ? viewPath(otherGame, viewId, viewName) : null;

  useEffect(() => {
    if (path) navigate(`${path}${search}${hash}`, { replace: true });
  }, [path, search, hash, navigate]);

  return path !== null;
}
