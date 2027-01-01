import { describe, expect, it } from 'vitest';
import { displayName, formatUpdated, isFresh, isSearchable } from './character-sync.ts';

const NOW = Date.parse('2026-12-31T12:00:00.000Z');
const minutesAgo = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

describe('isSearchable', () => {
  it('needs two letters, not counting spaces', () => {
    expect(isSearchable('t')).toBe(false);
    expect(isSearchable(' t ')).toBe(false);
    expect(isSearchable('th')).toBe(true);
  });
});

describe('displayName', () => {
  it('starts with a capital, accents included', () => {
    expect(displayName('thrall')).toBe('Thrall');
    expect(displayName('élune')).toBe('Élune');
  });
});

describe('isFresh', () => {
  it('lasts 15 minutes', () => {
    expect(isFresh(minutesAgo(14), NOW)).toBe(true);
    expect(isFresh(minutesAgo(15), NOW)).toBe(false);
  });
});

describe('formatUpdated', () => {
  it('says how long ago', () => {
    expect(formatUpdated(minutesAgo(20), NOW)).toBe('Updated 20 minutes ago');
  });

  it('is just now under a minute, and when the server is slightly ahead', () => {
    expect(formatUpdated(minutesAgo(0.5), NOW)).toBe('Updated just now');
    expect(formatUpdated(minutesAgo(-0.5), NOW)).toBe('Updated just now');
  });
});
