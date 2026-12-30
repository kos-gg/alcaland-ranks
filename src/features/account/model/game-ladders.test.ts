import { describe, expect, it } from 'vitest';
import { Game, SimpleView } from '@/features/views/api/view-types.ts';
import { formatOwnCount, groupByGame, maxOwnLadders } from './game-ladders.ts';

const ladder = (id: string, game: Game, owners: string[]): SimpleView => ({
  id,
  name: id,
  owners,
  published: true,
  entitiesIds: [],
  game,
  featured: false,
});

describe('groupByGame', () => {
  it('lists own ladders and counts followed ones in each game, in the order of the games', () => {
    const own = [
      ladder('a', 'WOW', ['jaina']),
      ladder('b', 'WOW', ['thrall', 'jaina']),
      ladder('c', 'LOL', ['jaina']),
    ];
    const followed = [ladder('d', 'WOW_CLASSIC', ['thrall'])];

    const rows = groupByGame(own, followed, 'jaina').map((ladders) => [
      ladders.game.label,
      ladders.own.map(({ id }) => id),
      ladders.followed,
    ]);

    expect(rows).toEqual([
      ['Retail', ['a', 'b'], 0],
      ['Forever', [], 0],
      ['Classic', [], 1],
      ['League of Legends', ['c'], 0],
    ]);
  });

  it("leaves out everyone else's ladders, which an admin gets too", () => {
    const mine = ladder('a', 'WOW', ['jaina']);
    const everyones = [mine, ladder('b', 'WOW', ['thrall'])];

    expect(groupByGame(everyones, [], 'jaina')[0].own).toEqual([mine]);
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
