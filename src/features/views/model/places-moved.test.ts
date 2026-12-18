import { describe, expect, it } from 'vitest';
import { formatPlacesMoved } from './places-moved.ts';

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
