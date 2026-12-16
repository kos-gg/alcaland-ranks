import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { formatRankChange, getScoreClass } from '@/games/wow/retail/utils.ts';
import './example-ladder.css';

interface ExampleRow {
  name: string;
  characterClass: string;
  realm: string;
  score: number;
  /** Places moved since the last update: up is positive. */
  moved: number;
  /** M+ score gained in the last 24 hours. */
  gained: number;
}

const ROWS: ExampleRow[] = [
  {
    name: 'Saelith',
    characterClass: 'Mage',
    realm: 'Tarren Mill',
    score: 4120,
    moved: 1,
    gained: 86,
  },
  {
    name: 'Brakkor',
    characterClass: 'Death Knight',
    realm: 'Ragnaros',
    score: 3890,
    moved: -1,
    gained: 12,
  },
  {
    name: 'Lunaria',
    characterClass: 'Druid',
    realm: 'Tarren Mill',
    score: 3610,
    moved: 0,
    gained: 0,
  },
  {
    name: 'Velkan',
    characterClass: 'Paladin',
    realm: 'Sanguino',
    score: 3450,
    moved: 2,
    gained: 140,
  },
  { name: 'Nyx', characterClass: 'Rogue', realm: 'Sanguino', score: 3120, moved: -1, gained: 0 },
  {
    name: 'Ilyra',
    characterClass: 'Priest',
    realm: 'Ragnaros',
    score: 2640,
    moved: -1,
    gained: 31,
  },
];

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
        {ROWS.map((row, i) => (
          <li key={row.name} className="example-ladder-row">
            <span className={`example-ladder-spine ${getScoreClass(row.score)}`} />
            <span className="example-ladder-rank num">
              {i + 1}
              <span
                className={`example-ladder-moved example-ladder-moved--${row.moved > 0 ? 'up' : 'down'}`}
                aria-hidden={true}
              >
                {row.moved === 0 ? '' : formatRankChange(row.moved)}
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
