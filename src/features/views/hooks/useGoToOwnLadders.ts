import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';

/** Takes the user from a ladder to their list, unless they have already left the ladder. */
export function useGoToOwnLadders() {
  const navigate = useNavigate();
  const game = useGame();

  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  return () => {
    if (isOpen.current) navigate(`/${game}`);
  };
}
