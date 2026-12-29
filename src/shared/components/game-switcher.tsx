import { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { GAMES, GameSlug } from '@/shared/game/game.ts';
import { GameIcon } from './game-icon.tsx';
import './game-switcher.css';

/**
 * Every game side by side, flush, over the site's bar. The one you are in is lit in its colour
 * and joins the bar below it; on a phone the row scrolls rather than squeezing the names.
 */
export function GameSwitcher({ currentGame }: Readonly<{ currentGame: GameSlug | null }>) {
  return (
    <nav className="game-switcher" aria-label="Games">
      {GAMES.map(({ slug, label, icon, color }) => (
        <Link
          key={slug}
          to={`/${slug}`}
          className="game-switcher-item"
          aria-current={slug === currentGame}
          style={{ '--game-color': color } as CSSProperties}
        >
          <GameIcon src={icon} />
          <span className="game-switcher-name">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
