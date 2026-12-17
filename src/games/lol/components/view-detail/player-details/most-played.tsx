import { useChampion } from '@/games/lol/api/data-dragon.ts';
import { ChampionStats, formatKda, kdaTier, winrateTone } from '@/games/lol/model/match-stats.ts';
import { ChampionIcon } from './champion-icon.tsx';
import '@/games/lol/components/shared/stat-tones.css';
import './most-played.css';

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** The champions a player has played most lately: how often, how often they won, their KDA. */
export function MostPlayed({ champions }: Readonly<{ champions: ChampionStats[] }>) {
  const champion = useChampion();

  return (
    <ul className="lol-champions">
      {champions.map((c) => (
        <li key={c.championId} className="lol-champion">
          <ChampionIcon
            className="lol-champion-icon"
            championId={c.championId}
            championName={c.championName}
          />
          <span className="lol-champion-name">
            {champion(c.championId)?.name ?? c.championName}
          </span>
          <span className="lol-champion-games num">
            {c.games} {c.games === 1 ? 'game' : 'games'}
          </span>
          <span className={`num lol-tone--${winrateTone(c.wins / c.games)}`}>
            {percent(c.wins / c.games)}
          </span>
          <span className={`lol-champion-kda num lol-kda--${kdaTier(c.kda)}`}>
            {formatKda(c.kda)}
          </span>
        </li>
      ))}
    </ul>
  );
}
