import { describe, expect, it } from 'vitest';
import { Game, SimpleView } from '@/features/views/api/view-types.ts';
import { countLadders, formatOwnCount, maxOwnLadders } from './ladder-counts.ts';

const ladder = (id: string, game: Game, owners: string[]): SimpleView => ({
  id,
  name: id,
  owners,
  published: true,
  entitiesIds: [],
  game,
  featured: false,
});

describe('countLadders', () => {
  it('counts own and followed ladders in each game, in the order of the games', () => {
    const own = [
      ladder('a', 'WOW', ['jaina']),
      ladder('b', 'WOW', ['thrall', 'jaina']),
      ladder('c', 'LOL', ['jaina']),
    ];
    const followed = [ladder('d', 'WOW_CLASSIC', ['thrall'])];

    expect(countLadders(own, followed, 'jaina')).toEqual([
      { game: 'wow', label: 'Retail', own: 2, followed: 0 },
      { game: 'wow-forever', label: 'Forever', own: 0, followed: 0 },
      { game: 'wow-classic', label: 'Classic', own: 0, followed: 1 },
      { game: 'lol', label: 'League of Legends', own: 1, followed: 0 },
    ]);
  });

  it("leaves out everyone else's ladders, which an admin gets too", () => {
    const everyones = [ladder('a', 'WOW', ['jaina']), ladder('b', 'WOW', ['thrall'])];

    expect(countLadders(everyones, [], 'jaina')[0].own).toBe(1);
  });
});

describe('maxOwnLadders', () => {
  it('is two in each game', () => {
    expect(maxOwnLadders(['USER'])).toBe(2);
  });

  it('has no limit for an admin', () => {
    expect(maxOwnLadders(['USER', 'ADMIN'])).toBeNull();
  });
});

describe('formatOwnCount', () => {
  it('counts against the limit when there is one', () => {
    expect(formatOwnCount(1, 2)).toBe('1 of 2');
  });

  it('is only the number when there is none', () => {
    expect(formatOwnCount(5, null)).toBe('5');
  });
});
