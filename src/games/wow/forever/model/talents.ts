import { WowTalentGroup, WowTalentTree } from '@/games/wow/forever/api/forever-types.ts';
import { talentBuild } from '@/games/wow/model/talent-build.ts';
import talentTrees from './talent-trees.json';

const CLASSES: Record<string, number[][]> = talentTrees.classes;

/**
 * Wowhead's talent calculator, embeddable, opened on the character's build. Null when the
 * build can't be written: a class or a talent Wowhead's trees (talent-trees.json) don't have.
 * Wowhead stamps the build with the trees' version.
 */
export const wowheadTalentCalc = (
  characterClass: string,
  trees: WowTalentTree[],
): string | null => {
  const classTrees = CLASSES[characterClass];
  if (!classTrees) return null;

  const ranks = new Map(
    trees.flatMap((tree) => tree.talents).map((talent) => [talent.spellId, talent.rank]),
  );
  const build = talentBuild(classTrees, ranks);
  if (build === null) return null;

  return `https://www.wowhead.com/forever/talent-calc/embed/${characterClass.toLowerCase()}/${talentTrees.hashVersion}${build}`;
};

/** The talent points spent in a spec, across its trees. */
export const pointsOf = (spec: WowTalentGroup): number =>
  spec.specializations.reduce((points, tree) => points + tree.points, 0);

/** The specs worth showing: the active one, and the other when it has points spent. */
export const specsToShow = (specs: WowTalentGroup[]): WowTalentGroup[] =>
  specs.filter((spec) => spec.active || pointsOf(spec) > 0);

/** Where the active spec is among them; the first when none says it is. */
export const activeSpecIndex = (specs: WowTalentGroup[]): number =>
  Math.max(
    0,
    specs.findIndex((spec) => spec.active),
  );

/**
 * A spec named after its tree with the most points, the first one on a tie, as players call
 * it; by its place, "Spec 2", while it has none.
 */
export const specName = (spec: WowTalentGroup, position: number): string =>
  pointsOf(spec) > 0
    ? spec.specializations.reduce((main, tree) => (tree.points > main.points ? tree : main)).name
    : `Spec ${position + 1}`;
