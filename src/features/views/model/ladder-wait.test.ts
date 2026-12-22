import { describe, expect, it } from 'vitest';
import { ladderLimitMs } from './ladder-wait.ts';

const MINUTE = 60_000;

describe('ladderLimitMs', () => {
  it('gives a minute to a ladder of characters', () => {
    expect(ladderLimitMs(false, 10)).toBe(MINUTE);
  });

  it.each([
    [50, 2],
    [100, 3],
    [200, 3],
  ])('gives a guild of %i members %i minutes', (members, minutes) => {
    expect(ladderLimitMs(true, members)).toBe(minutes * MINUTE);
  });

  it('gives three minutes to a guild whose size is not known yet', () => {
    expect(ladderLimitMs(true)).toBe(3 * MINUTE);
  });
});
