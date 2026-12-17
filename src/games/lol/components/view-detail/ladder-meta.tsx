import { Gem, Trophy, Users } from 'lucide-react';
import { LolPlayer, Queue, QUEUE_KEYS } from '@/games/lol/api/lol-types.ts';
import { formatTier, highestLeague, isDiamondOrAbove } from '@/games/lol/model/ranked.ts';
import '@/games/lol/components/shared/tier-colors.css';
import './ladder-meta.css';

interface LadderMetaProps {
  players: LolPlayer[];
  queue: Queue;
}

/** Under a ladder's name: how many players it has, how high it reaches in the queue and how
 *  many are in Diamond or above. */
export function LadderMeta({ players, queue }: Readonly<LadderMetaProps>) {
  const leagues = players.flatMap((p) => p.leagues[QUEUE_KEYS[queue]] ?? []);
  const highest = highestLeague(leagues);
  const diamondOrAbove = leagues.filter(isDiamondOrAbove).length;

  return (
    <>
      <span className="header-meta-item">
        <Users className="header-meta-icon" aria-hidden={true} />
        {players.length} {players.length === 1 ? 'player' : 'players'}
      </span>
      {highest && (
        <span className="header-meta-item">
          <Trophy className="header-meta-icon" aria-hidden={true} />
          Highest{' '}
          <strong className="lol-meta-tier" data-tier={highest.tier.toLowerCase()}>
            {formatTier(highest)}
          </strong>
        </span>
      )}
      {diamondOrAbove > 0 && (
        <span className="header-meta-item">
          <Gem className="header-meta-icon" aria-hidden={true} />
          {diamondOrAbove} in Diamond or above
        </span>
      )}
    </>
  );
}
