import './dungeon-grid.css';
import { memo, useId, useMemo } from 'react';
import { MythicPlusRun, WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';
import { passesPicks } from '@/features/views/model/picks.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { LadderNoResults } from '@/games/wow/components/ladder-no-results.tsx';
import { CharacterDungeonScore, DungeonCard, ShownRun } from './dungeon-card.tsx';

interface DungeonGridProps {
  profiles: WowProfile[];
  cachedProfiles: WowProfile[];
  season: Season;
  /** The classes listed; none picked lists them all. */
  pickedClasses: string[];
  search: string;
  shownRun: ShownRun | null;
  onRunShown: () => void;
}

function getCharacterScoresForDungeon(
  profiles: WowProfile[],
  dungeonId: string,
): CharacterDungeonScore[] {
  return profiles
    .map((character) => ({
      character,
      bestRun: character.mythicPlusBestRuns.find((br) => br.run.shortName === dungeonId),
    }))
    .sort((a, b) => {
      const scoreDiff = (b.bestRun?.run.score ?? 0) - (a.bestRun?.run.score ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.bestRun?.run.clearTimeMs ?? Infinity) - (b.bestRun?.run.clearTimeMs ?? Infinity);
    })
    .map((score, index) => ({ ...score, rank: score.bestRun ? index + 1 : undefined }));
}

function getWinningRun(scores: CharacterDungeonScore[]): MythicPlusRun | undefined {
  return scores.find((s) => s.bestRun)?.bestRun?.run;
}

export const DungeonGrid = memo(function DungeonGrid({
  profiles,
  cachedProfiles,
  season,
  pickedClasses,
  search,
  shownRun,
  onRunShown,
}: Readonly<DungeonGridProps>) {
  const titleId = useId();
  const listed = useMemo(
    () =>
      new Set(
        profiles.filter((c) => passesPicks(pickedClasses, c.class) && matchesName(c.name, search)),
      ),
    [profiles, pickedClasses, search],
  );
  const dungeonData = useMemo(
    () =>
      season.dungeons.map((dungeon) => {
        const characterScores = getCharacterScoresForDungeon(profiles, dungeon.shortName);
        return {
          dungeon,
          // Ranked before filtering, so each one listed still shows their place in the group.
          characterScores: characterScores.filter(({ character }) => listed.has(character)),
          // The best of the whole ladder, so a filtered dungeon doesn't crown the best of those left.
          winningRun: getWinningRun(characterScores),
        };
      }),
    [profiles, season.dungeons, listed],
  );

  return (
    <section className="dungeon-section" aria-labelledby={titleId}>
      <div className="dungeon-section-head">
        <h2 id={titleId} className="dungeon-section-title">
          Dungeons
        </h2>
        <p className="dungeon-section-note">Each character's best run, best first</p>
      </div>
      {listed.size > 0 ? (
        <div className="dungeon-grid">
          {dungeonData.map(({ dungeon, characterScores, winningRun }) => (
            <DungeonCard
              // A new filter starts from its first page.
              key={`${dungeon.dungeonId}-${pickedClasses.join()}-${search}`}
              dungeon={dungeon}
              characterScores={characterScores}
              winningRun={winningRun}
              cachedProfiles={cachedProfiles}
              shownRun={shownRun?.shortName === dungeon.shortName ? shownRun : null}
              onRunShown={onRunShown}
            />
          ))}
        </div>
      ) : (
        <LadderNoResults />
      )}
    </section>
  );
});
