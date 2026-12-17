import { useState } from 'react';
import { LolMatch } from '@/games/lol/api/lol-types.ts';
import { useChampion } from '@/games/lol/api/data-dragon.ts';
import { MatchRow } from './match-row.tsx';
import { MatchupDialog } from './matchup-dialog.tsx';
import { MostPlayed } from './most-played.tsx';
import { RoleSplit } from './role-split.tsx';
import { summarize, topChampions, winrateTone } from '@/games/lol/model/match-stats.ts';
import '@/games/lol/components/shared/stat-tones.css';
import './player-details.css';

interface PlayerDetailsProps {
  playerName: string;
  matches: LolMatch[];
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

export function PlayerDetails({ playerName, matches }: Readonly<PlayerDetailsProps>) {
  const [openMatch, setOpenMatch] = useState<LolMatch | null>(null);
  const champion = useChampion();

  if (matches.length === 0) {
    return <p className="lol-details-empty">No recent games in this queue.</p>;
  }

  const summary = summarize(matches);
  const champions = topChampions(matches);
  // Behind it all, the art of the champion they play most, as the client shows a player's.
  const splashUrl = champions.length > 0 ? champion(champions[0].championId)?.splashUrl : undefined;

  return (
    <div className="lol-details">
      {splashUrl && (
        <div
          className="lol-details-splash"
          style={{ backgroundImage: `url(${splashUrl})` }}
          aria-hidden={true}
        />
      )}
      <p className="lol-details-summary">
        <span className="lol-details-count">Last {matches.length} games</span>
        <span className="lol-details-record num">
          {summary.wins}W {summary.losses}L
        </span>
        {summary.winrate !== null && (
          <span className={`lol-details-winrate num lol-tone--${winrateTone(summary.winrate)}`}>
            {percent(summary.winrate)}
          </span>
        )}
        {summary.remakes > 0 && (
          <span className="lol-details-remakes">
            ({summary.remakes} {summary.remakes === 1 ? 'remake' : 'remakes'} not counted)
          </span>
        )}
      </p>

      <div className="lol-details-columns">
        <section aria-label="Most played champions">
          <h4 className="lol-details-heading">Most played</h4>
          <MostPlayed champions={champions} />
        </section>

        <section aria-label="Roles">
          <h4 className="lol-details-heading">Roles</h4>
          <RoleSplit matches={matches} />
        </section>
      </div>

      <section aria-label="Matches">
        <h4 className="lol-details-heading">Matches</h4>
        <ul className="lol-matches">
          {matches.map((match) => (
            <MatchRow key={match.id} match={match} onOpen={setOpenMatch} />
          ))}
        </ul>
      </section>

      {openMatch && (
        <MatchupDialog
          playerName={playerName}
          match={openMatch}
          onClose={() => setOpenMatch(null)}
        />
      )}
    </div>
  );
}
