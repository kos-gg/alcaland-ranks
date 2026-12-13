import { Link } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';

interface GuildLadderLinkProps {
  /** The ladder that already follows the guild. */
  trackedViewId: string | null;
  isAlreadyOwned: boolean;
}

/** Opens the ladder a guild already has: the way on for its owners, a look before joining for others. */
export function GuildLadderLink({ trackedViewId, isAlreadyOwned }: Readonly<GuildLadderLinkProps>) {
  const game = useGame();
  if (!trackedViewId) return null;

  return (
    <Link
      to={`/${game}/${trackedViewId}`}
      className={`btn ${isAlreadyOwned ? 'btn-primary' : 'btn-quiet'}`}
    >
      {isAlreadyOwned ? 'Open ladder' : 'View ladder'}
    </Link>
  );
}
