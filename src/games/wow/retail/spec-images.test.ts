import { describe, expect, it } from 'vitest';
import { getSpecImageKey, getSpecName } from './spec-images.ts';

describe('getSpecName', () => {
  it('drops the class the rankings add to a shared spec name', () => {
    expect(getSpecName('Warrior', 'Protection Warrior')).toBe('Protection');
    expect(getSpecName('Death Knight', 'Frost Death Knight')).toBe('Frost');
  });

  it('keeps a spec name that has no class in it', () => {
    expect(getSpecName('Warrior', 'Protection')).toBe('Protection');
    expect(getSpecName('Monk', 'Brew Master')).toBe('Brew Master');
  });
});

describe('getSpecImageKey', () => {
  it('finds the same icon whether or not the class is in the spec name', () => {
    expect(getSpecImageKey('Warrior', 'Protection Warrior')).toBe('warrior_protection');
    expect(getSpecImageKey('Death Knight', 'Frost Death Knight')).toBe('deathknight_frost');
    expect(getSpecImageKey('Shaman', 'Restoration Shaman')).toBe('shaman_restoration');
    expect(getSpecImageKey('Monk', 'Mist Weaver')).toBe('monk_mistweaver');
  });
});
