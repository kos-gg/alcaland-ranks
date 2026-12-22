import { describe, expect, it } from 'vitest';
import { formatPlacesMoved, placesMoved } from './places-moved.ts';

describe('formatPlacesMoved', () => {
  it('marks places climbed with an up arrow', () => {
    expect(formatPlacesMoved(3)).toBe('▲3');
  });

  it('marks places lost with a down arrow and no sign', () => {
    expect(formatPlacesMoved(-2)).toBe('▼2');
  });

  it('groups the thousands of a big rank', () => {
    expect(formatPlacesMoved(1234)).toBe(`▲${(1234).toLocaleString()}`);
  });
});

describe('placesMoved', () => {
  const moves = (before: string[], now: string[]) => Object.fromEntries(placesMoved(before, now));

  it('counts the places climbed and lost', () => {
    expect(moves(['Ana', 'Bea', 'Carla'], ['Carla', 'Ana', 'Bea'])).toEqual({
      Carla: 2,
      Ana: -1,
      Bea: -1,
    });
  });

  it('moves nobody when someone joins above them', () => {
    expect(moves(['Ana', 'Bea'], ['New', 'Ana', 'Bea'])).toEqual({ Ana: 0, Bea: 0 });
  });

  it('moves nobody when someone above them leaves', () => {
    expect(moves(['Gone', 'Ana', 'Bea'], ['Ana', 'Bea'])).toEqual({ Ana: 0, Bea: 0 });
  });
});
