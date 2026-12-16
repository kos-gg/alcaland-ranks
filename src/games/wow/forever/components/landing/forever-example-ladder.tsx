import { CSSProperties } from 'react';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { CLASS_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import './forever-example-ladder.css';

const MAX_LEVEL = 60;

interface ExampleRow {
  name: string;
  characterClass: string;
  level: number;
  /** How far into the level, 0 to 1. */
  progress: number;
  /** Places moved since the last update: up is positive. */
  moved: number;
  /** Levels gained in the last 24 hours. */
  gained: number;
}

const ROWS: ExampleRow[] = [
  {
    name: 'Daxan Windfury',
    characterClass: 'Warrior',
    level: 60,
    progress: 0,
    moved: 0,
    gained: 0,
  },
  {
    name: 'Saelith Dawnmere',
    characterClass: 'Mage',
    level: 58,
    progress: 0.72,
    moved: 0,
    gained: 2,
  },
  {
    name: 'Lunaria Thornwood',
    characterClass: 'Druid',
    level: 57,
    progress: 0.4,
    moved: 0,
    gained: 1,
  },
  {
    name: 'Velkan Ashbrand',
    characterClass: 'Paladin',
    level: 55,
    progress: 0.15,
    moved: 1,
    gained: 3,
  },
  {
    name: 'Nyx Shadeveil',
    characterClass: 'Rogue',
    level: 54,
    progress: 0.88,
    moved: -1,
    gained: 0,
  },
  {
    name: 'Torvin Oakshot',
    characterClass: 'Hunter',
    level: 49,
    progress: 0.3,
    moved: 0,
    gained: 2,
  },
];

const movedLabel = (moved: number): string =>
  moved === 0 ? 'Same place' : `Moved ${moved > 0 ? 'up' : 'down'} ${Math.abs(moved)}`;

const percent = (progress: number): string => `${Math.round(progress * 100)}%`;

/** A made-up leveling group drawn like a real ladder, so a visitor sees what they would get. */
export function ForeverExampleLadder() {
  return (
    <figure className="forever-example" aria-labelledby="forever-example-name">
      <figcaption className="forever-example-head">
        <span className="forever-example-titles">
          <span id="forever-example-name" className="forever-example-name">
            Fresh Start Crew
          </span>
          <span className="forever-example-meta">6 characters, updated 40 min ago</span>
        </span>
        <span className="forever-example-badge">Example</span>
      </figcaption>
      <ol className="forever-example-rows">
        {ROWS.map((row, i) => {
          const maxed = row.level === MAX_LEVEL;
          return (
            <li
              key={row.name}
              className="forever-example-row"
              style={
                {
                  '--class-color': CLASS_COLORS[getClassSlug(row.characterClass)],
                } as CSSProperties
              }
            >
              <span className="forever-example-rank num">
                {i + 1}
                <span
                  className={`forever-example-moved forever-example-moved--${row.moved > 0 ? 'up' : 'down'}`}
                  aria-hidden={true}
                >
                  {row.moved > 0 && `↑ ${row.moved}`}
                  {row.moved < 0 && `↓ ${-row.moved}`}
                </span>
                <span className="sr-only">{movedLabel(row.moved)}</span>
              </span>
              <img
                src={CLASS_IMAGES[getClassImageKey(row.characterClass)]}
                alt={row.characterClass}
                className="forever-example-class"
              />
              <span className="forever-example-who">
                <span className="forever-example-character">{row.name}</span>
                <span className="forever-example-xp">
                  <span
                    className={`forever-example-xp-track${maxed ? ' forever-example-xp-track--max' : ''}`}
                    role="img"
                    aria-label={
                      maxed
                        ? 'Max level'
                        : `${percent(row.progress)} of the way to level ${row.level + 1}`
                    }
                  >
                    <span
                      className="forever-example-xp-fill"
                      style={{ width: maxed ? '100%' : percent(row.progress) }}
                    />
                  </span>
                  <span className="forever-example-xp-text num" aria-hidden={true}>
                    {maxed ? 'Max level' : `${percent(row.progress)} to ${row.level + 1}`}
                  </span>
                </span>
              </span>
              <span className="forever-example-level">
                <span className="forever-example-level-label">Level</span>
                <span className="forever-example-level-line">
                  <span className="forever-example-level-value num">{row.level}</span>
                  <span className="forever-example-gained num" title="Gained last 24h">
                    {row.gained > 0 && `+${row.gained}`}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
