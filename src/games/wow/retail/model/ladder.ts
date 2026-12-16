import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { ColumnSort } from '@/games/wow/column-sort.ts';

/** A character with its real place in the ladder (0-based), kept when the rows are filtered or sorted. */
export interface PlacedCharacter {
  character: WowProfile;
  index: number;
  /** M+ score gained since the last update, whole points. */
  gained: number;
}

export type LadderSort = ColumnSort<'score' | 'ilvl' | 'gained'>;

/**
 * Whole points gained since the last update. A drop counts as none, and so does a character
 * still syncing or new to the ladder: there is nothing to compare.
 */
export const scoreGained = (character: WowProfile, before: WowProfile | undefined): number =>
  character.score !== null && before?.score != null
    ? Math.max(0, Math.round(character.score - before.score))
    : 0;

/** The ladder's own order: M+ score, highest first. */
export const DEFAULT_SORT: LadderSort = { key: 'score', direction: 'desc' };

const isSyncing = ({ character }: PlacedCharacter) => character.score === null;

/**
 * Sorting by score is the ladder order (or its reverse); by item level or points gained, the
 * ladder breaks ties.
 * A character still syncing has neither number yet, so it stays at the bottom either way.
 */
export function sortLadder(rows: PlacedCharacter[], { key, direction }: LadderSort) {
  const sign = direction === 'desc' ? 1 : -1;
  const value = (row: PlacedCharacter) =>
    key === 'ilvl' ? row.character.equippedItemLevel : row.gained;
  return [...rows].sort(
    (a, b) =>
      Number(isSyncing(a)) - Number(isSyncing(b)) ||
      (key === 'score'
        ? sign * (a.index - b.index)
        : sign * (value(b) - value(a)) || a.index - b.index),
  );
}
