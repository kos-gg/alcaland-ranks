import { describe, it, expect } from 'vitest';
import { specImage } from './spec-images.ts';

describe('specImage', () => {
  it("finds the trees Forever names differently from today's game", () => {
    expect(specImage('Shaman', 'Elemental Combat')).toContain('shaman_elementalcombat');
    expect(specImage('Priest', 'Shadow Magic')).toContain('priest_shadowmagic');
    expect(specImage('Druid', 'Feral Combat')).toContain('druid_feralcombat');
  });

  it('falls back to the question mark for a tree without an icon', () => {
    expect(specImage('Shaman', 'Spec 2')).toContain('unknown-spec');
  });
});
