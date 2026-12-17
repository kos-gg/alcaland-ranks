// Specialization icons, named "<class>_<spec>.webp" with Retail's spec names.
const modules = import.meta.glob('@/games/wow/retail/assets/specs/*.webp', {
  eager: true,
  import: 'default',
});

export const SPEC_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => {
    const key = path.split('/').pop()!.replace('.webp', '');
    return [key, url as string];
  }),
);

const normalizeKey = (s: string): string => s.toLowerCase().replace(/\s+/g, '');

/**
 * The spec's own name. Raider.IO's rankings add the class to the specs that share a name
 * across classes ("Protection Warrior", "Frost Death Knight"); its runs don't.
 */
export const getSpecName = (className: string, specName: string): string => {
  const suffix = ` ${className}`;
  return specName.toLowerCase().endsWith(suffix.toLowerCase())
    ? specName.slice(0, -suffix.length)
    : specName;
};

/** ("Death Knight", "Frost") → "deathknight_frost", the key of SPEC_IMAGES. */
export const getSpecImageKey = (className: string, specName: string): string =>
  `${normalizeKey(className)}_${normalizeKey(getSpecName(className, specName))}`;
