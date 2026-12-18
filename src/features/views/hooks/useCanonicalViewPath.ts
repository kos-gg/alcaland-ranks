import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { toSlug, viewPath } from '@/features/views/model/view-path.ts';

/** Puts the ladder's current name in its URL, keeping the rest of it, such as an invitation. */
export function useCanonicalViewPath(viewId: string | undefined, viewName: string) {
  const game = useGame();
  const { slug } = useParams();
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const isStale = !!viewId && viewName !== '' && (slug ?? '') !== toSlug(viewName);

  useEffect(() => {
    if (isStale) navigate(`${viewPath(game, viewId, viewName)}${search}${hash}`, { replace: true });
  }, [isStale, game, viewId, viewName, search, hash, navigate]);
}
