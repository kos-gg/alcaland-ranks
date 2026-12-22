import { useMemo } from 'react';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { usePicks } from '@/games/wow/hooks/usePicks.ts';
import { filterOptions } from '@/games/wow/model/filter-options.ts';

/** The classes the whole ladder is filtered by, the character list and the dungeons alike. */
export function useClassFilter(characters: WowProfile[]) {
  // A character still syncing has no class yet.
  const classes = useMemo(
    () => filterOptions(characters.filter((c) => c.score !== null).map((c) => c.class)),
    [characters],
  );
  const [pickedClasses, setPickedClasses] = usePicks(classes);

  return { classes, pickedClasses, setPickedClasses };
}
