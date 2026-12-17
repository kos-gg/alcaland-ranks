import { LolMatch } from '@/games/lol/api/lol-types.ts';
import { roleSplit } from '@/games/lol/model/match-stats.ts';
import { positionOf } from '@/games/lol/model/positions.ts';
import './role-split.css';

/** How a player's games split across the roles they played, the most played first. */
export function RoleSplit({ matches }: Readonly<{ matches: LolMatch[] }>) {
  const roles = roleSplit(matches);
  const mostPlayedRole = Math.max(...roles.map((r) => r.games), 1);

  return (
    <ul className="lol-roles">
      {roles.map(({ position, games }) => {
        const role = positionOf(position)!;
        return (
          <li key={position} className="lol-role">
            <img src={role.icon} alt={role.label} title={role.label} />
            <span className="lol-role-bar">
              <span
                className="lol-role-fill"
                style={{ width: `${(games / mostPlayedRole) * 100}%` }}
              />
            </span>
            <span className="num">
              {games} {games === 1 ? 'game' : 'games'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
