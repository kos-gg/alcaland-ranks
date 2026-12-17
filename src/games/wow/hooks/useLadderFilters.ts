import { useMemo, useState } from 'react';
import { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { usePageSize } from '@/features/views/hooks/usePageSize.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { passesPicks } from '@/features/views/model/picks.ts';
import { ColumnSort } from '@/games/wow/column-sort.ts';
import { PlacedEntry } from '@/games/wow/model/level-ladder.ts';
import { usePicks } from './usePicks.ts';

interface Filterable {
  characterClass: string;
  race: string;
}

interface LadderFiltersOptions<
  C extends Filterable,
  E extends { character: C },
  P,
  K extends string,
> {
  /** The ladder, in its order. */
  entries: E[];
  pending: PendingEntity<P>[];
  classOptions: string[];
  raceOptions: string[];
  /** Whether a character's names hold what was searched. Kept the same between renders. */
  matchesSearch: (character: C, search: string) => boolean;
  /** How a character still being added is searched by. */
  pendingName: (entity: P) => string;
  initialSort: ColumnSort<K>;
  /** Kept the same between renders, as the two below. */
  sortRows: (rows: PlacedEntry<E>[], sort: ColumnSort<K>) => PlacedEntry<E>[];
  nextSort: (sort: ColumnSort<K>, key: K) => ColumnSort<K>;
}

/**
 * A Warcraft ladder as the visitor narrows it: searched by name, filtered by class and race,
 * sorted by a column and paged. Every change goes back to the first page.
 */
export function useLadderFilters<
  C extends Filterable,
  E extends { character: C },
  P,
  K extends string,
>({
  entries,
  pending,
  classOptions,
  raceOptions,
  matchesSearch,
  pendingName,
  initialSort,
  sortRows,
  nextSort,
}: LadderFiltersOptions<C, E, P, K>) {
  const [search, setSearch] = useState('');
  const [classes, setClasses] = usePicks(classOptions);
  const [races, setRaces] = usePicks(raceOptions);
  const [sort, setSort] = useState(initialSort);
  const isFiltered = classes.length > 0 || races.length > 0;

  // Each entry keeps its real place, so a filtered or sorted row still shows where it stands.
  const visibleEntries = useMemo(
    () =>
      sortRows(
        entries
          .map((entry, index) => ({ entry, position: index + 1 }))
          .filter(
            ({ entry: { character } }) =>
              passesPicks(classes, character.characterClass) &&
              passesPicks(races, character.race) &&
              matchesSearch(character, search),
          ),
        sort,
      ),
    [entries, classes, races, search, sort, matchesSearch, sortRows],
  );
  // A pending character has no class or race yet, so it can only match an unfiltered ladder.
  const visiblePending = isFiltered
    ? []
    : pending.filter(({ entity }) => matchesName(pendingName(entity), search));
  // Sized by the whole ladder, so the options hold still while the filters narrow it.
  const pageSize = usePageSize(entries.length);
  const { pageItems, pagination } = useEntityPage(visibleEntries, pageSize.rowsPerPage);

  const fromFirstPage =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      pagination.goFirst();
    };

  return {
    search,
    setSearch: fromFirstPage(setSearch),
    classes,
    setClasses: fromFirstPage(setClasses),
    races,
    setRaces: fromFirstPage(setRaces),
    clearFilters: isFiltered
      ? () => {
          setClasses([]);
          setRaces([]);
          pagination.goFirst();
        }
      : null,
    sort,
    sortBy: (key: K) => {
      setSort((current) => nextSort(current, key));
      pagination.goFirst();
    },
    pageItems,
    visiblePending,
    hasNoResults: visibleEntries.length === 0 && visiblePending.length === 0,
    pagination,
    pageSize,
  };
}
