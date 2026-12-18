import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { ColumnSort } from '@/games/wow/column-sort.ts';

/** A character with its real place in the ladder (0-based), kept when the rows are filtered or sorted. */
export interface PlacedCharacter {
  character: WowProfile;
  index: number;
}

export type LadderSort = ColumnSort<'score' | 'ilvl'>;

/**
 * Whole points gained in the last 24 hours. A drop counts as none, and so does a character
 * still syncing or new to the ladder: there is nothing to compare.
 */
export const scoreGained = (character: WowProfile, before: WowProfile | undefined): number =>
  character.score !== null && before !== undefined && before.score !== null
    ? Math.max(0, Math.round(character.score - before.score))
    : 0;

/**
 * Item levels gained in the last 24 hours, compared as shown: whole levels, so 672.4 after
 * 672.0 is no gain. A drop counts as none: it is a swap, not lost gear.
 */
export const ilvlGained = (character: WowProfile, before: WowProfile | undefined): number =>
  character.score !== null && before !== undefined
    ? Math.max(0, Math.floor(character.equippedItemLevel) - Math.floor(before.equippedItemLevel))
    : 0;

/** The ladder's own order: M+ score, highest first. */
export const DEFAULT_SORT: LadderSort = { key: 'score', direction: 'desc' };

const isSyncing = ({ character }: PlacedCharacter) => character.score === null;

/**
 * Sorting by score is the ladder order (or its reverse); by item level, the ladder breaks ties.
 * A character still syncing has neither number yet, so it stays at the bottom either way.
 */
export function sortLadder(rows: PlacedCharacter[], { key, direction }: LadderSort) {
  const sign = direction === 'desc' ? 1 : -1;
  const ilvl = (row: PlacedCharacter) => row.character.equippedItemLevel;
  return [...rows].sort(
    (a, b) =>
      Number(isSyncing(a)) - Number(isSyncing(b)) ||
      (key === 'score'
        ? sign * (a.index - b.index)
        : sign * (ilvl(b) - ilvl(a)) || a.index - b.index),
  );
}
