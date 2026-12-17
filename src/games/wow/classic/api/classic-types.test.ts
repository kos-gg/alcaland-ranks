import { describe, expect, it } from 'vitest';
import { classicSettings } from './classic-types.ts';

describe('classicSettings', () => {
  it("reads a Classic ladder's mode", () => {
    expect(classicSettings({ type: 'wow_classic', mode: 'ERA', isGuild: false })?.mode).toBe('ERA');
  });

  it("has none for another game's ladder, or a ladder without settings", () => {
    expect(classicSettings({ type: 'wow', isGuild: true })).toBeNull();
    expect(classicSettings(null)).toBeNull();
    expect(classicSettings(undefined)).toBeNull();
  });
});
