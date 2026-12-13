import { describe, expect, it } from 'vitest';
import { formatGuildName } from './guild-name.ts';

describe('formatGuildName', () => {
  it('starts every word with a capital letter', () => {
    expect(formatGuildName(' frikis y un calvo ')).toBe('Frikis Y Un Calvo');
  });

  it('keeps the capital letters that were typed', () => {
    expect(formatGuildName('TSALAB')).toBe('TSALAB');
  });
});
