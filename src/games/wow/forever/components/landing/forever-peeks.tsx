import { ItemSlot } from '@/games/wow/components/character-panel/item-slot.tsx';
import { CharacterStats } from '@/games/wow/forever/components/view-detail/character-panel/character-stats.tsx';
import { Professions } from '@/games/wow/forever/components/view-detail/character-panel/professions.tsx';
import shamanTalents from '@/games/wow/assets/landing/shaman-talents.webp';
import { EXAMPLE_CHARACTERS } from './example-characters.ts';
import { WARRIOR_GEAR, WARRIOR_STATS } from '@/games/wow/landing/example-warrior.ts';
import { HUNTER_PROFESSIONS } from './peek-data.ts';
import './forever-peeks.css';

const byName = (name: string) => EXAMPLE_CHARACTERS.find((c) => c.name === name)!;

const WARRIOR = { ...byName('Draka'), items: WARRIOR_GEAR, stats: WARRIOR_STATS };
const HUNTER = { ...byName('Rasha'), professions: HUNTER_PROFESSIONS };

/** A glimpse of what opens under a character: the app's own pieces, on the example group. */
export function ForeverPeeks() {
  return (
    <section className="game-intro-section" aria-labelledby="forever-peeks-title">
      <div className="game-intro-section-head">
        <h2 id="forever-peeks-title" className="game-intro-section-title">
          Everything about your companions
        </h2>
        <p className="game-intro-section-lead">
          Open anyone on the ladder to see where they are on their journey, without asking them to
          log in.
        </p>
      </div>

      <div className="forever-peeks">
        <article className="game-intro-card forever-peek--gear">
          <h3 className="game-intro-card-title">The gear they wear</h3>
          <p className="game-intro-card-text">
            Every item they have on, framed in its quality. Point at one for its tooltip, as in the
            game.
          </p>
          <div className="forever-peek-gear">
            {WARRIOR_GEAR.map((item) => (
              <ItemSlot key={item.slot} slot={item.slot} item={item} />
            ))}
          </div>
        </article>

        <article className="game-intro-card forever-peek--talents">
          <h3 className="game-intro-card-title">Their talents</h3>
          <p className="game-intro-card-text">
            Each build in Wowhead&apos;s calculator, to see how they chose to spec.
          </p>
          <img
            className="forever-peek-talents"
            src={shamanTalents}
            alt="A shaman's talents: Elemental 32, Enhancement 11, Restoration 8"
            loading="lazy"
          />
        </article>

        <article className="game-intro-card forever-peek--professions">
          <h3 className="game-intro-card-title">Their professions</h3>
          <p className="game-intro-card-text">
            What each of them gathers and crafts, and how far they are, so you know who to ask.
          </p>
          <Professions character={HUNTER} />
        </article>

        <article className="game-intro-card forever-peek--stats">
          <h3 className="game-intro-card-title">Their stats</h3>
          <p className="game-intro-card-text">
            The numbers of their character pane, coloured by kind.
          </p>
          <CharacterStats character={WARRIOR} />
        </article>
      </div>
    </section>
  );
}
