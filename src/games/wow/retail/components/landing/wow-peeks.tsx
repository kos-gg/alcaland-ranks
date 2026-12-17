import { Quantile } from '@/games/wow/retail/components/view-detail/character-ladder/quantile.tsx';
import { RankingsTable } from '@/games/wow/retail/components/view-detail/character-ladder/rankings-table.tsx';
import { DungeonCard } from '@/games/wow/retail/components/view-detail/dungeon-grid/dungeon-card.tsx';
import { MURDER_ROW, MURDER_ROW_SCORES, SAELITH, SAELITH_BEFORE } from './peek-data.ts';
import './wow-peeks.css';

/** A glimpse of what the ladder shows: the app's own pieces, on the example group. */
export function WowPeeks() {
  return (
    <section className="game-intro-section" aria-labelledby="wow-peeks-title">
      <div className="game-intro-section-head">
        <h2 id="wow-peeks-title" className="game-intro-section-title">
          Every key, every ranking
        </h2>
        <p className="game-intro-section-lead">
          Open anyone on the ladder to see where they stand, or compare the group dungeon by
          dungeon.
        </p>
      </div>

      <div className="wow-peeks">
        <article className="game-intro-card wow-peek--rankings">
          <h3 className="game-intro-card-title">Where they stand</h3>
          <p className="game-intro-card-text">
            Their place in the world, the region and their realm: overall, in their class and in
            each spec, with the places they gained or lost.
          </p>
          <Quantile quantile={SAELITH.quantile} />
          <RankingsTable character={SAELITH} cachedProfile={SAELITH_BEFORE} />
        </article>

        <article className="game-intro-card wow-peek--dungeon">
          <h3 className="game-intro-card-title">Every dungeon, side by side</h3>
          <p className="game-intro-card-text">
            Each one&apos;s best key, its time and the score it gave, with a crown on the best of
            the group.
          </p>
          <DungeonCard
            dungeon={MURDER_ROW}
            characterScores={MURDER_ROW_SCORES}
            winningRun={MURDER_ROW_SCORES[0].bestRun.run}
            cachedProfiles={[SAELITH_BEFORE]}
            shownRun={null}
            onRunShown={() => {}}
            expandable={false}
          />
        </article>
      </div>
    </section>
  );
}
