import { describe, it, expect } from 'vitest';
import { createModeOf } from './create-mode.ts';

describe('createModeOf', () => {
  it('starts in guild mode when asked for a guild', () => {
    expect(createModeOf('guild')).toBe('guild');
  });

  it('starts with characters when asked for nothing in particular', () => {
    expect(createModeOf(undefined)).toBe('characters');
  });

  it('starts with characters when asked for a mode it does not know', () => {
    expect(createModeOf('players')).toBe('characters');
  });
});
