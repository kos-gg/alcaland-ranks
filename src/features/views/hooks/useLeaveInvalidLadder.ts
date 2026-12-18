import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';

/** Takes the visitor to the game's ladders when the one they opened doesn't exist. */
export function useLeaveInvalidLadder(isValid: boolean) {
  const navigate = useNavigate();
  const game = useGame();

  useEffect(() => {
    if (!isValid) navigate(`/${game}`);
  }, [isValid, navigate, game]);
}
