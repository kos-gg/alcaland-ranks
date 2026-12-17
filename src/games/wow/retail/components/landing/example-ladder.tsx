import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { formatPlacesMoved } from '@/features/views/model/places-moved.ts';
import { getScoreClass } from '@/games/wow/retail/utils.ts';
import { EXAMPLE_CHARACTERS } from './example-characters.ts';
import './example-ladder.css';

const movedLabel = (moved: number): string =>
  moved === 0 ? 'Same place' : `Moved ${moved > 0 ? 'up' : 'down'} ${Math.abs(moved)}`;

/** A made-up ladder drawn like a real one, so a visitor sees what they would get. */
export function ExampleLadder() {
  return (
    <figure className="example-ladder" aria-labelledby="example-ladder-name">
      <figcaption className="example-ladder-head">
        <span className="example-ladder-titles">
          <span id="example-ladder-name" className="example-ladder-name">
            Alcaland Pushers
          </span>
          <span className="example-ladder-meta">6 characters, updated 40 min ago</span>
        </span>
        <span className="example-ladder-badge">Example</span>
      </figcaption>
      <ol className="example-ladder-rows">
        {EXAMPLE_CHARACTERS.map((row, i) => (
          <li key={row.name} className="example-ladder-row">
            <span className={`example-ladder-spine ${getScoreClass(row.score)}`} />
            <span className="example-ladder-rank num">
              {i + 1}
              <span
                className={`example-ladder-moved example-ladder-moved--${row.moved > 0 ? 'up' : 'down'}`}
                aria-hidden={true}
              >
                {row.moved === 0 ? '' : formatPlacesMoved(row.moved)}
              </span>
              <span className="sr-only">{movedLabel(row.moved)}</span>
            </span>
            <img
              src={CLASS_IMAGES[getClassImageKey(row.characterClass)]}
              alt={row.characterClass}
              className="example-ladder-class"
            />
            <span className="example-ladder-who">
              <span className="example-ladder-character">{row.name}</span>
              <span className="example-ladder-realm">{row.realm}</span>
            </span>
            <span className={`example-ladder-score num ${getScoreClass(row.score)}`}>
              {row.score.toLocaleString('en')}
            </span>
            {/* Beside the score it adds to, as on a real ladder; its slot stays when there is none. */}
            <span className="example-ladder-gained num" title="Gained last 24h">
              {row.gained > 0 && `+${row.gained}`}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
