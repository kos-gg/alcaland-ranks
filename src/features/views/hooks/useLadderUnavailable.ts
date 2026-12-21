import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { isMissingLadder, ladderNotFoundState } from '@/features/views/model/not-found.ts';

export function useLadderUnavailable(isValid: boolean, error: unknown) {
  const navigate = useNavigate();
  const game = useGame();
  const { showError } = useToast();
  const isMissing = !isValid || isMissingLadder(error);

  useEffect(() => {
    if (isMissing) navigate(`/${game}`, { replace: true, state: ladderNotFoundState });
  }, [isMissing, navigate, game]);

  useEffect(() => {
    if (error && !isMissing) showError("Couldn't load this ladder, please try again");
  }, [error, isMissing, showError]);
}
