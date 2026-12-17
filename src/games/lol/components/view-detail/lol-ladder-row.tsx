import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { winrateTone } from '@/games/lol/model/match-stats.ts';
import { positionOf } from '@/games/lol/model/positions.ts';
import { profileIconUrl } from '@/games/lol/api/data-dragon.ts';
import { LadderEntry } from '@/games/lol/model/ladder.ts';
import { PlayerDetails } from './player-details/player-details.tsx';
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
  const position = league && positionOf(league.teamPosition);
  // Only a ranked player has games in the queue to open.
  const canOpen = expandable && league !== null;

  const playerLabel = (
    <>
      {dataDragonVersion ? (
        <img
          className="lol-player-icon"
          src={profileIconUrl(dataDragonVersion, player.summonerIcon)}
          alt=""
          aria-hidden={true}
        />
      ) : (
        <span className="lol-player-icon lol-player-icon--empty" aria-hidden={true} />
      )}
      <span className="lol-player-id">
        <span className="lol-player-names">
          <span className="lol-player-name">{player.summonerName}</span>
          <span className="lol-player-tag">#{player.summonerTag}</span>
        </span>
        {(position || player.alias) && (
          <span className="lol-player-more">
            {position && (
              <img
                className="lol-player-role"
                src={position.icon}
                alt={position.label}
                title={`Plays mostly ${position.label}`}
              />
            )}
            {player.alias && (
              <span className="lol-player-alias" title="Alias">
                {player.alias}
              </span>
            )}
          </span>
        )}
      </span>
    </>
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
              {standingChange > 0 ? `▲${standingChange}` : `▼${-standingChange}`}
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
              {playerLabel}
            </button>
          ) : (
            <div className="lol-player">{playerLabel}</div>
          )}
        </td>
        <td className="lol-cell-secondary num">{player.summonerLevel}</td>
        <RankCell league={league} />
        <td className="lol-cell-change num">
          {lpChange !== null && lpChange !== 0 && (
            <span
              className={`lol-chip${lpChange < 0 ? ' lol-chip--down' : ''}`}
              title="LP gained last 24h"
            >
              {lpChange > 0 ? `+${lpChange}` : `−${Math.abs(lpChange)}`}
            </span>
          )}
        </td>
        <td className="lol-cell-secondary">{league && <RecentForm matches={league.matches} />}</td>
        <td className="lol-cell-secondary num">{league?.gamesPlayed}</td>
        <td className="lol-cell-secondary num">
          {league && (
            <span className={`lol-tone--${winrateTone(league.winrate)}`}>
              {Math.round(league.winrate * 100)}%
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
      {isExpanded && canOpen && league && (
        <tr className="lol-details-row">
          <td colSpan={10}>
            <PlayerDetails playerName={player.summonerName} matches={league.matches} />
          </td>
        </tr>
      )}
    </>
  );
}
