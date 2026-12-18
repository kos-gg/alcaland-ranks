import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { formatPlacesMoved } from '@/features/views/model/places-moved.ts';
import { formatPercent, winrateTone } from '@/games/lol/model/match-stats.ts';
import { LadderEntry } from '@/games/lol/model/ladder.ts';
import { LpChip } from '@/games/lol/components/shared/lp-chip.tsx';
import { PlayerDetails } from './player-details/player-details.tsx';
import { PlayerIdentity } from './player-identity.tsx';
import { RankCell } from './rank-cell.tsx';
import { RecentForm } from './recent-form.tsx';
import '@/games/lol/components/shared/chip.css';
import '@/games/lol/components/shared/stat-tones.css';

interface LolLadderRowProps {
  entry: LadderEntry;
  dataDragonVersion: string | undefined;
  /** False for a row to look at only, like the landing's example: it opens no details. */
  expandable: boolean;
}

export function LolLadderRow({
  entry,
  dataDragonVersion,
  expandable,
}: Readonly<LolLadderRowProps>) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { player, league, lpChange, standing, standingChange } = entry;
  const riotId = `${player.summonerName}#${player.summonerTag}`;
  const opggUrl = `https://www.op.gg/summoners/euw/${encodeURIComponent(
    `${player.summonerName}-${player.summonerTag}`,
  )}`;
  // Only a ranked player has games in the queue to open.
  const canOpen = expandable && league !== null;

  const identity = (
    <PlayerIdentity
      player={player}
      teamPosition={league?.teamPosition}
      dataDragonVersion={dataDragonVersion}
    />
  );

  return (
    <>
      <tr
        className={`lol-row${canOpen ? ' lol-row--expandable' : ''}${league ? '' : ' lol-row--unranked'}`}
        data-expanded={isExpanded}
        onClick={canOpen ? () => setIsExpanded((prev) => !prev) : undefined}
      >
        {/* Places moved under the place, as on the other games' ladders. */}
        <td className="lol-cell-standing num">
          {standing ?? '—'}
          {standingChange !== null && standingChange !== 0 && (
            <span
              className={`lol-chip lol-standing-change${standingChange < 0 ? ' lol-chip--down' : ''}`}
              title="Places moved last 24h"
            >
              {formatPlacesMoved(standingChange)}
            </span>
          )}
        </td>
        <td className="lol-cell-player">
          {canOpen ? (
            <button
              type="button"
              className="lol-player lol-player-toggle"
              aria-expanded={isExpanded}
            >
              {identity}
            </button>
          ) : (
            <div className="lol-player">{identity}</div>
          )}
        </td>
        <td className="lol-cell-secondary num">{player.summonerLevel}</td>
        <RankCell league={league} />
        <td className="lol-cell-change num">
          {lpChange !== null && lpChange !== 0 && (
            <LpChip lp={lpChange} title="LP gained last 24h" />
          )}
        </td>
        <td className="lol-cell-secondary">{league && <RecentForm matches={league.matches} />}</td>
        <td className="lol-cell-secondary num">{league?.gamesPlayed}</td>
        <td className="lol-cell-secondary num">
          {league && (
            <span className={`lol-tone--${winrateTone(league.winrate)}`}>
              {formatPercent(league.winrate)}
            </span>
          )}
        </td>
        <td className="lol-cell-link">
          <a
            href={opggUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${riotId} on op.gg`}
            title="Open on op.gg"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="lol-link-icon" />
          </a>
        </td>
        {/* The player's name is the button that opens them; this only says the row opens. */}
        <td className="lol-cell-chevron" aria-hidden={true}>
          {canOpen && <ChevronDown className="lol-row-chevron" />}
        </td>
      </tr>
      {isExpanded && league && (
        <tr className="lol-details-row">
          <td colSpan={10}>
            <PlayerDetails playerName={player.summonerName} matches={league.matches} />
          </td>
        </tr>
      )}
    </>
  );
}
