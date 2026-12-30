import { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { viewPath } from '@/features/views/model/view-path.ts';
import { GameIcon } from '@/shared/components/game-icon.tsx';
import { formatOwnCount, GameLadders } from './model/game-ladders.ts';
import './GameLaddersRow.css';

interface GameLaddersRowProps {
  ladders: GameLadders;
  max: number | null;
}

export const GameLaddersRow = ({ ladders, max }: Readonly<GameLaddersRowProps>) => {
  const { game, own, followed } = ladders;

  return (
    <tr>
      <th scope="row">
        <Link
          to={`/${game.slug}`}
          className="game-ladders-game"
          style={{ '--game-color': game.color } as CSSProperties}
        >
          <GameIcon src={game.icon} />
          {game.label}
        </Link>
        {own.length > 0 && (
          <ul className="game-ladders-own">
            {own.map(({ id, name }) => (
              <li key={id}>
                <Link to={viewPath(game.slug, id, name)} className="game-ladders-ladder">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </th>
      <td>{formatOwnCount(own.length, max)}</td>
      <td>{followed}</td>
    </tr>
  );
};
