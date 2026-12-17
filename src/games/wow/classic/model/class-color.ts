import { CSSProperties } from 'react';
import { CLASS_TEXT_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';

/**
 * What gives a character's name its class colour: the colour, and the class it is of, by which
 * Era's parchment swaps in a darker one (classic-theme.css).
 */
export const classColorProps = (characterClass: string) => {
  const slug = getClassSlug(characterClass);
  return {
    'data-class': slug,
    style: { '--class-color': CLASS_TEXT_COLORS[slug] } as CSSProperties,
  };
};
