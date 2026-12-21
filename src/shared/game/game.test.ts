import { describe, it, expect } from 'vitest';
import { gameSlugOf } from './game.ts';

describe('gameSlugOf', () => {
  it("is the slug of the backend's game", () => {
    expect(gameSlugOf('WOW')).toBe('wow');
    expect(gameSlugOf('WOW_FOREVER')).toBe('wow-forever');
    expect(gameSlugOf('WOW_CLASSIC')).toBe('wow-classic');
    expect(gameSlugOf('LOL')).toBe('lol');
  });

  it('is undefined for a game the app does not have', () => {
    expect(gameSlugOf('DOTA')).toBeUndefined();
  });
});
