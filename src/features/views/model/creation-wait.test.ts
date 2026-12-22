import { describe, expect, it } from 'vitest';
import { creationLimitMs } from './creation-wait.ts';

const MINUTE = 60_000;

describe('creationLimitMs', () => {
  it('gives a minute to a ladder of characters', () => {
    expect(creationLimitMs(false, 10)).toBe(MINUTE);
  });

  it.each([
    [50, 2],
    [100, 3],
    [200, 5],
  ])('gives a guild of %i members %i minutes', (members, minutes) => {
    expect(creationLimitMs(true, members)).toBe(minutes * MINUTE);
  });

  it('gives three minutes to a guild whose size is not known yet', () => {
    expect(creationLimitMs(true)).toBe(3 * MINUTE);
  });
});
