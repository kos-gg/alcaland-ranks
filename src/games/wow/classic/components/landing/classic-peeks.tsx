import { ClassicMode } from '@/features/views/api/view-types.ts';
import { ItemSlot } from '@/games/wow/components/character-panel/item-slot.tsx';
import { compareStats } from '@/games/wow/classic/model/compare.ts';
import { CharacterStats } from '@/games/wow/classic/components/view-detail/character-panel/character-stats.tsx';
import { Tombstone } from '@/games/wow/classic/components/view-detail/tombstone.tsx';
import { levelProgress, MAX_LEVEL } from '@/games/wow/model/experience.ts';
import shamanTalents from '@/games/wow/assets/landing/shaman-talents.webp';
import { EXAMPLE_DRUID, EXAMPLE_LADDERS, EXAMPLE_WARRIOR } from './example-ladders.ts';
import '@/games/wow/classic/components/view-detail/compare/compare-characters.css';
import './classic-peeks.css';

/** Hardcore's question: who is still alive, and where the others fell. */
function StillStanding() {
  const { characters } = EXAMPLE_LADDERS.ERA_HARDCORE!;
  const dead = characters.filter((c) => c.isDead);

  return (
    <article className="game-intro-card classic-peek--mode">
      <h3 className="game-intro-card-title">Who is still standing</h3>
      <p className="game-intro-card-text">
        The living and the dead, and the level each one died at.
      </p>
      <div className="classic-peek-tally">
        <span>
          <span className="classic-peek-count num">{characters.length - dead.length}</span> alive
        </span>
        <span className="classic-peek-dead">
          <span className="classic-peek-count num">{dead.length}</span> dead
        </span>
      </div>
      <ul className="classic-peek-list">
        {dead.map((c) => (
          <li key={c.id}>
            <span>{c.name}</span>
            <span className="classic-peek-dead">
              <Tombstone />
              Died at level {c.level}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

/** Era's question: who has made it to the top, and who is closest behind. */
function ReachedSixty() {
  const { characters, snapshot } = EXAMPLE_LADDERS.ERA!;
  const levelBefore = (id: number) => snapshot.find((c) => c.id === id)?.level;
  const atMax = characters.filter((c) => c.level === MAX_LEVEL);
  const closest = characters.find((c) => c.level < MAX_LEVEL)!;
  const progress = levelProgress(closest.level, closest.experience);

  return (
    <article className="game-intro-card classic-peek--mode">
      <h3 className="game-intro-card-title">Who reached 60</h3>
      <p className="game-intro-card-text">Who has made it to the top, and who is closest behind.</p>
      <ul className="classic-peek-list">
        {atMax.map((c) => (
          <li key={c.id}>
            <span>{c.name}</span>
            <span className="classic-peek-max">
              {levelBefore(c.id) === MAX_LEVEL ? 'Level 60' : 'Reached 60 today'}
            </span>
          </li>
        ))}
        <li>
          <span>{closest.name}</span>
          <span className="num">
            {closest.level}, {Math.floor((progress?.fraction ?? 0) * 100)}% to {closest.level + 1}
          </span>
        </li>
      </ul>
    </article>
  );
}

/** A glimpse of what opens under a character: the app's own pieces, on the example group. */
export function ClassicPeeks({ mode }: Readonly<{ mode: ClassicMode }>) {
  const comparison = compareStats(EXAMPLE_WARRIOR, EXAMPLE_DRUID)[0];

  return (
    <section className="game-intro-section" aria-labelledby="classic-peeks-title">
      <div className="game-intro-section-head">
        <h2 id="classic-peeks-title" className="game-intro-section-title">
          Everything about your characters
        </h2>
        <p className="game-intro-section-lead">
          Open anyone on the ladder to see how far they have come, without asking them to log in.
        </p>
      </div>

      <div className="classic-peeks">
        {mode === 'ERA_HARDCORE' ? <StillStanding /> : <ReachedSixty />}

        <article className="game-intro-card classic-peek--gear">
          <h3 className="game-intro-card-title">The gear they wear</h3>
          <p className="game-intro-card-text">
            Every item on them, framed in its quality. Point at one for its tooltip, as in the game.
          </p>
          <div className="classic-peek-gear">
            {EXAMPLE_WARRIOR.items.map((item) => (
              <ItemSlot key={item.slot} slot={item.slot} item={item} />
            ))}
          </div>
        </article>

        <article className="game-intro-card classic-peek--stats">
          <h3 className="game-intro-card-title">Their stats</h3>
          <p className="game-intro-card-text">
            The numbers of their character pane, group by group.
          </p>
          <CharacterStats character={EXAMPLE_WARRIOR} />
        </article>

        <article className="game-intro-card classic-peek--talents">
          <h3 className="game-intro-card-title">Their talents</h3>
          <p className="game-intro-card-text">
            Each build in Wowhead&apos;s calculator, to see how they chose to spec.
          </p>
          <img
            className="classic-peek-talents"
            src={shamanTalents}
            alt="A shaman's talents: Elemental 32, Enhancement 11, Restoration 8"
            loading="lazy"
          />
        </article>

        <article className="game-intro-card classic-peek--compare">
          <h3 className="game-intro-card-title">Any two, side by side</h3>
          <p className="game-intro-card-text">
            Pick two from the ladder and line up their gear, stats and talents. The better of each
            pair stands out.
          </p>
          <table className="compare-stats-group classic-peek-compare">
            <thead>
              <tr>
                <th scope="col">{EXAMPLE_WARRIOR.name}</th>
                <td />
                <th scope="col">{EXAMPLE_DRUID.name}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(({ label, values, winner }) => (
                <tr key={label}>
                  <td
                    className={
                      winner === 0 ? 'compare-more' : winner === 1 ? 'compare-less' : undefined
                    }
                  >
                    {values[0]}
                  </td>
                  <th scope="row">{label}</th>
                  <td
                    className={
                      winner === 1 ? 'compare-more' : winner === 0 ? 'compare-less' : undefined
                    }
                  >
                    {values[1]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      </div>
    </section>
  );
}
