import { useState } from 'react';
import { LolMatch } from '@/games/lol/api/lol-types.ts';
import { MatchRow } from './match-row.tsx';
import { MatchupDialog } from './matchup-dialog.tsx';

interface MatchListProps {
  playerName: string;
  matches: LolMatch[];
}

/** A player's games, newest first; one opens on both sides of its lane. */
export function MatchList({ playerName, matches }: Readonly<MatchListProps>) {
  const [openMatch, setOpenMatch] = useState<LolMatch | null>(null);

  return (
    <>
      <ul className="lol-matches">
        {matches.map((match) => (
          <MatchRow key={match.id} match={match} onOpen={setOpenMatch} />
        ))}
      </ul>
      {openMatch && (
        <MatchupDialog
          playerName={playerName}
          match={openMatch}
          onClose={() => setOpenMatch(null)}
        />
      )}
    </>
  );
}
