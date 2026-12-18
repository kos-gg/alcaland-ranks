import UNKNOWN_SPEC_IMAGE from '@/games/wow/forever/assets/unknown-spec.webp';

// Talent tree icons, named "<class>_<tree>.webp" with Blizzard's tree names.
const modules = import.meta.glob('@/games/wow/forever/assets/specs/*.webp', {
  eager: true,
  import: 'default',
});

const SPEC_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => [
    path.split('/').pop()!.replace('.webp', ''),
    url as string,
  ]),
);

const normalizeKey = (s: string): string => s.toLowerCase().replace(/\s+/g, '');

/** ("Druid", "Feral Combat") → the tree's icon; the question mark for one without an icon. */
export const specImage = (characterClass: string, specName: string): string =>
  SPEC_IMAGES[`${normalizeKey(characterClass)}_${normalizeKey(specName)}`] ?? UNKNOWN_SPEC_IMAGE;
