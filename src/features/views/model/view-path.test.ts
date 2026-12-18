import { describe, expect, it } from 'vitest';
import { toSlug, viewPath } from './view-path.ts';

describe('toSlug', () => {
  it('joins the words of the name with dashes, in lower case', () => {
    expect(toSlug('Los del Raid (Jueves)')).toBe('los-del-raid-jueves');
  });

  it('drops accents and keeps the letters', () => {
    expect(toSlug('Señores del Caos Ñ')).toBe('senores-del-caos-n');
  });

  it('is empty for a name without letters or digits', () => {
    expect(toSlug('⚔️ !!')).toBe('');
  });

  it('cuts a long name without leaving a dash at the end', () => {
    const slug = toSlug(`${'a'.repeat(59)} tail`);

    expect(slug).toBe('a'.repeat(59));
  });
});

describe('viewPath', () => {
  it('puts the slug of the name after the id', () => {
    expect(viewPath('wow', 'aB3xK9pQ', 'Los del Raid')).toBe('/wow/aB3xK9pQ/los-del-raid');
  });

  it('is the id alone when the name gives no slug', () => {
    expect(viewPath('lol', 'aB3xK9pQ', '⚔️')).toBe('/lol/aB3xK9pQ');
  });
});
