import { formatPlacesMoved } from '@/features/views/model/places-moved.ts';
import { getRankChange, getScoreClass } from '@/games/wow/retail/utils.ts';
import './ranking-row.css';

type Ranks = { world: number; region: number; realm: number };

interface RankingRowProps {
  label: string;
  /** The class row takes the class's colour. */
  color?: string;
  icon?: string;
  /** The class has no score of its own. */
  score?: number | null;
  ranks: Ranks;
  before: Ranks | undefined;
}

/** A row of the rankings table: its score, then world, region and realm, each with its change. */
export function RankingRow({
  label,
  color,
  icon,
  score,
  ranks,
  before,
}: Readonly<RankingRowProps>) {
  return (
    <tr className="rankings-tr">
      <th scope="row" className="rankings-td-label" style={color ? { color } : undefined}>
        <span className="rankings-label">
          {icon && <img src={icon} alt="" aria-hidden={true} className="rankings-icon" />}
          <span className="rankings-name">{label}</span>
        </span>
      </th>
      <td className={`rankings-td num${score ? ` ${getScoreClass(score)}` : ''}`}>
        {score ? Math.round(score).toLocaleString() : ''}
      </td>
      {(['world', 'region', 'realm'] as const).map((key) => {
        const change = getRankChange(ranks[key], before?.[key]);
        return (
          <td key={key} className="rankings-td num">
            #{Math.round(ranks[key]).toLocaleString()}
            {change !== null && change !== 0 && (
              <span className={`rank-change ${change > 0 ? 'improved' : 'declined'}`}>
                <span aria-hidden={true}>{formatPlacesMoved(change)}</span>
                <span className="sr-only">
                  , {change > 0 ? 'up' : 'down'} {Math.abs(Math.round(change))}
                </span>
              </span>
            )}
          </td>
        );
      })}
    </tr>
  );
}
