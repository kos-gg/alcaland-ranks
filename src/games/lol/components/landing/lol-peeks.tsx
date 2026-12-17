import { useState } from 'react';
import { LolMatch, Queue, QUEUE_KEYS } from '@/games/lol/api/lol-types.ts';
import { buildLadder } from '@/games/lol/model/ladder.ts';
import { summarize, topChampions, winrateTone } from '@/games/lol/model/match-stats.ts';
import { RecentForm } from '@/games/lol/components/view-detail/recent-form.tsx';
import { MatchRow } from '@/games/lol/components/view-detail/player-details/match-row.tsx';
import { MatchupDialog } from '@/games/lol/components/view-detail/player-details/matchup-dialog.tsx';
import { MostPlayed } from '@/games/lol/components/view-detail/player-details/most-played.tsx';
import { RoleSplit } from '@/games/lol/components/view-detail/player-details/role-split.tsx';
import { EXAMPLE_LADDER, featuredPlayer } from './example-ladder.ts';
import '@/games/lol/components/shared/chip.css';
import '@/games/lol/components/shared/stat-tones.css';
import './lol-peeks.css';

/** A glimpse of what opens under a player: the app's own pieces, on the example's top player. */
export function LolPeeks({ queue }: Readonly<{ queue: Queue }>) {
  const [openMatch, setOpenMatch] = useState<LolMatch | null>(null);
  const player = featuredPlayer(queue);
  const { matches } = player.leagues[QUEUE_KEYS[queue]]!;
  const summary = summarize(matches);
  const climbers = buildLadder(EXAMPLE_LADDER.players, EXAMPLE_LADDER.snapshot, queue)
    .filter((entry) => entry.lpChange)
    .sort((a, b) => b.lpChange! - a.lpChange!);

  return (
    <section className="game-intro-section" aria-labelledby="lol-peeks-title">
      <div className="game-intro-section-head">
        <h2 id="lol-peeks-title" className="game-intro-section-title">
          More than a rank
        </h2>
        <p className="game-intro-section-lead">
          Open anyone on the ladder to see how their last games went and what they played.
        </p>
      </div>

      <div className="lol-peeks">
        <article className="game-intro-card lol-peek--form">
          <h3 className="game-intro-card-title">Who is on form</h3>
          <p className="game-intro-card-text">Their last games at a glance, newest first.</p>
          <div className="lol-peek-form">
            <RecentForm matches={matches} />
            <span className="lol-peek-record num">
              {summary.wins}W {summary.losses}L
              {summary.winrate !== null && (
                <span className={`lol-tone--${winrateTone(summary.winrate)}`}>
                  {Math.round(summary.winrate * 100)}%
                </span>
              )}
            </span>
          </div>
        </article>

        <article className="game-intro-card lol-peek--champions">
          <h3 className="game-intro-card-title">The champions they play</h3>
          <p className="game-intro-card-text">
            Most played lately, with how often they win on each.
          </p>
          <MostPlayed champions={topChampions(matches, 3)} />
        </article>

        <article className="game-intro-card lol-peek--roles">
          <h3 className="game-intro-card-title">Where they play</h3>
          <p className="game-intro-card-text">How their games split across the roles.</p>
          <RoleSplit matches={matches} />
        </article>

        <article className="game-intro-card lol-peek--matches">
          <h3 className="game-intro-card-title">Every game, and who they faced</h3>
          <p className="game-intro-card-text">
            Score, length and their lane opponent, game by game. Open one to see both sides.
          </p>
          <ul className="lol-matches">
            {matches.slice(0, 3).map((match) => (
              <MatchRow key={match.id} match={match} onOpen={setOpenMatch} />
            ))}
          </ul>
        </article>

        <article className="game-intro-card lol-peek--climb">
          <h3 className="game-intro-card-title">Who climbed today</h3>
          <p className="game-intro-card-text">LP won or lost in the last 24 hours.</p>
          <ul className="lol-peek-list">
            {climbers.map(({ player: p, lpChange }) => (
              <li key={p.summonerName}>
                <span>{p.summonerName}</span>
                <span className={`lol-chip num${lpChange! < 0 ? ' lol-chip--down' : ''}`}>
                  {lpChange! > 0 ? `+${lpChange}` : `−${Math.abs(lpChange!)}`}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {openMatch && (
        <MatchupDialog
          playerName={player.summonerName}
          match={openMatch}
          onClose={() => setOpenMatch(null)}
        />
      )}
    </section>
  );
}
