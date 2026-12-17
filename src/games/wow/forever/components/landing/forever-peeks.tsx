import { ItemSlot } from '@/games/wow/components/character-panel/item-slot.tsx';
import { CharacterStats } from '@/games/wow/forever/components/view-detail/character-panel/character-stats.tsx';
import { Professions } from '@/games/wow/forever/components/view-detail/character-panel/professions.tsx';
import shamanTalents from '@/games/wow/forever/assets/landing/shaman-talents.webp';
import { EXAMPLE_CHARACTERS } from './example-characters.ts';
import './forever-peeks.css';

const byName = (name: string) => EXAMPLE_CHARACTERS.find((c) => c.name === name)!;

const WARRIOR = byName('Draka');
const HUNTER = byName('Rasha');
const GEAR_SLOTS = [
  'Head',
  'Shoulders',
  'Chest',
  'Hands',
  'Feet',
  'Ring 2',
  'Main Hand',
  'Off Hand',
];

/** A glimpse of what opens under a character: the app's own pieces, on the example group. */
export function ForeverPeeks() {
  return (
    <section className="game-intro-section" aria-labelledby="forever-peeks-title">
      <div className="forever-peeks-head">
        <h2 id="forever-peeks-title" className="game-intro-section-title">
          Everything about your companions
        </h2>
        <p className="forever-peeks-lead">
          Open anyone on the ladder to see where they are on their journey, without asking them to
          log in.
        </p>
      </div>

      <div className="forever-peeks">
        <article className="forever-peek forever-peek--gear">
          <h3 className="forever-peek-title">The gear they wear</h3>
          <p className="forever-peek-text">
            Every item they have on, framed in its quality. Point at one for its tooltip, as in the
            game.
          </p>
          <div className="forever-peek-gear">
            {GEAR_SLOTS.map((slot) => (
              <ItemSlot
                key={slot}
                slot={slot}
                item={WARRIOR.items?.find((item) => item.slot === slot)}
              />
            ))}
          </div>
        </article>

        <article className="forever-peek forever-peek--talents">
          <h3 className="forever-peek-title">Their talents</h3>
          <p className="forever-peek-text">
            Each build in Wowhead&apos;s calculator, to see how they chose to spec.
          </p>
          <img
            className="forever-peek-talents"
            src={shamanTalents}
            alt="A shaman's talents: Elemental 32, Enhancement 11, Restoration 8"
            loading="lazy"
          />
        </article>

        <article className="forever-peek forever-peek--professions">
          <h3 className="forever-peek-title">Their professions</h3>
          <p className="forever-peek-text">
            What each of them gathers and crafts, and how far they are, so you know who to ask.
          </p>
          <Professions character={HUNTER} />
        </article>

        <article className="forever-peek forever-peek--stats">
          <h3 className="forever-peek-title">Their stats</h3>
          <p className="forever-peek-text">
            The numbers of their character pane, coloured by kind.
          </p>
          <CharacterStats character={WARRIOR} />
        </article>
      </div>
    </section>
  );
}
