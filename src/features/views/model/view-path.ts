import type { GameSlug } from '@/shared/game/game.ts';

const MAX_SLUG_LENGTH = 60;

/** The ladder's name as a URL segment: "Los del Raid (Jueves)" → "los-del-raid-jueves". */
export const toSlug = (name: string): string =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, '');

/** Only the id finds the ladder: the slug after it is for whoever reads the link. */
export const viewPath = (game: GameSlug, viewId: string, name: string): string => {
  const slug = toSlug(name);
  return slug ? `/${game}/${viewId}/${slug}` : `/${game}/${viewId}`;
};
