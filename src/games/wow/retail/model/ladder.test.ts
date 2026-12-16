import { describe, it, expect } from 'vitest';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { PlacedCharacter, scoreGained, sortLadder } from './ladder.ts';

const placed = (
  name: string,
  index: number,
  score: number | null,
  equippedItemLevel: number,
  gained = 0,
): PlacedCharacter => ({
  character: { name, score, equippedItemLevel } as WowProfile,
  index,
  gained,
});

// Already in ladder order, by score; the last one is still syncing.
const rows = [
  placed('Top', 0, 3000, 640, 12),
  placed('Mid', 1, 2500, 655, 0),
  placed('Low', 2, 2000, 655, 140),
  placed('Syncing', 3, null, 0),
];

const names = (sorted: PlacedCharacter[]) => sorted.map(({ character }) => character.name);

describe('sortLadder', () => {
  it('keeps the ladder order by score, highest first', () => {
    expect(names(sortLadder(rows, { key: 'score', direction: 'desc' }))).toEqual([
      'Top',
      'Mid',
      'Low',
      'Syncing',
    ]);
  });

  it('reverses it by score, lowest first, with a syncing character still last', () => {
    expect(names(sortLadder(rows, { key: 'score', direction: 'asc' }))).toEqual([
      'Low',
      'Mid',
      'Top',
      'Syncing',
    ]);
  });

  it('sorts by item level, the ladder breaking ties', () => {
    expect(names(sortLadder(rows, { key: 'ilvl', direction: 'desc' }))).toEqual([
      'Mid',
      'Low',
      'Top',
      'Syncing',
    ]);
    expect(names(sortLadder(rows, { key: 'ilvl', direction: 'asc' }))).toEqual([
      'Top',
      'Mid',
      'Low',
      'Syncing',
    ]);
  });

  it('sorts by points gained, who climbs most first, the ladder breaking ties', () => {
    expect(names(sortLadder(rows, { key: 'gained', direction: 'desc' }))).toEqual([
      'Low',
      'Top',
      'Mid',
      'Syncing',
    ]);
  });

  it('keeps each character’s place in the ladder', () => {
    expect(sortLadder(rows, { key: 'ilvl', direction: 'desc' })[0].index).toBe(1);
  });
});

describe('scoreGained', () => {
  const profile = (score: number | null) => ({ score }) as WowProfile;

  it('counts whole points gained since the last update', () => {
    expect(scoreGained(profile(3001.6), profile(3000))).toBe(2);
  });

  it('counts none for a drop, a character still syncing or one new to the ladder', () => {
    expect(scoreGained(profile(2990), profile(3000))).toBe(0);
    expect(scoreGained(profile(null), profile(3000))).toBe(0);
    expect(scoreGained(profile(3000), undefined)).toBe(0);
  });
});
