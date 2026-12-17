import { useMemo } from 'react';
import { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { Pager } from '@/features/views/components/shared/pager.tsx';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/classic/model/character.ts';
import {
  DEFAULT_SORT,
  buildLadder,
  sortLadder,
  toggleSort,
} from '@/games/wow/classic/model/ladder.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { NameSearch } from '@/features/views/components/shared/name-search.tsx';
import { LadderNoResults } from '@/games/wow/components/ladder-no-results.tsx';
import { LadderToolbar } from '@/games/wow/components/ladder-toolbar.tsx';
import { IconFilter } from '@/games/wow/components/icon-filter.tsx';
import { useComparison } from '@/games/wow/classic/hooks/useComparison.ts';
import { useLadderFilters } from '@/games/wow/hooks/useLadderFilters.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceFilterImage } from '@/games/wow/race-images.ts';
import { VANILLA_CLASSES } from '@/games/wow/classic/constants/classes.ts';
import { ClassicLadderRow } from './classic-ladder-row.tsx';
import { CompareActions } from './compare/compare-actions.tsx';
import { CompareCharacters } from './compare/compare-characters.tsx';
import { ClassicPendingRow } from './classic-pending-row.tsx';
import { SortColumn } from './sort-column.tsx';
import './classic-ladder.css';

const matchesSearch = (character: ClassicCharacter, search: string) =>
  matchesName(character.name, search) || matchesName(character.alias ?? '', search);

interface ClassicLadderProps {
  characters: ClassicCharacter[];
  cachedCharacters: ClassicCharacter[];
  pending: PendingEntity<CharacterRef>[];
  /** False for a ladder to look at only: its rows open no panel, and nothing is compared. */
  expandable?: boolean;
}

export function ClassicLadder({
  characters,
  cachedCharacters,
  pending,
  expandable = true,
}: Readonly<ClassicLadderProps>) {
  const entries = useMemo(
    () => buildLadder(characters, cachedCharacters),
    [characters, cachedCharacters],
  );
  const raceOptions = useMemo(
    () => [...new Set(characters.map((c) => c.race))].sort((a, b) => a.localeCompare(b)),
    [characters],
  );
  const comparison = useComparison(characters);
  const ladder = useLadderFilters({
    entries,
    pending,
    classOptions: VANILLA_CLASSES,
    raceOptions,
    matchesSearch,
    pendingName: formatCharacterName,
    initialSort: DEFAULT_SORT,
    sortRows: sortLadder,
    nextSort: toggleSort,
  });

  if (comparison.isOpen && comparison.pair) {
    return (
      <section className="classic-ladder" aria-label="Character comparison">
        <CompareCharacters characters={comparison.pair} onClose={comparison.stop} />
      </section>
    );
  }

  return (
    <section className="classic-ladder" aria-label="Ladder">
      <LadderToolbar
        search={
          <NameSearch label="Search character" value={ladder.search} onChange={ladder.setSearch} />
        }
        onClear={ladder.clearFilters}
      >
        {expandable && characters.length > 1 && <CompareActions comparison={comparison} />}
        <IconFilter
          label="Class"
          options={VANILLA_CLASSES}
          iconOf={(c) => CLASS_IMAGES[getClassImageKey(c)]}
          picked={ladder.classes}
          onChange={ladder.setClasses}
        />
        <IconFilter
          label="Race"
          options={raceOptions}
          iconOf={getRaceFilterImage}
          picked={ladder.races}
          onChange={ladder.setRaces}
        />
      </LadderToolbar>
      <table className="classic-table">
        <thead>
          <tr>
            <td className="classic-cell-position" />
            <td className="classic-cell-avatar" />
            <SortColumn
              label="last seen"
              sortKey="lastLogin"
              sort={ladder.sort}
              onSort={ladder.sortBy}
              className="classic-head-character"
            />
            <SortColumn
              label="class"
              sortKey="class"
              sort={ladder.sort}
              onSort={ladder.sortBy}
              className="classic-cell-class"
            />
            <SortColumn
              label="level"
              sortKey="level"
              sort={ladder.sort}
              onSort={ladder.sortBy}
              className="level-cell"
            />
            <td />
          </tr>
        </thead>
        <tbody>
          {ladder.pageItems.map(({ entry, position }) => (
            <ClassicLadderRow
              key={entry.character.id}
              position={position}
              entry={entry}
              expandable={expandable}
              selection={
                comparison.isPicking
                  ? {
                      selected: comparison.isPicked(entry.character.id),
                      onToggle: () => comparison.toggle(entry.character.id),
                    }
                  : null
              }
            />
          ))}
          {ladder.visiblePending.map(({ entity, status }) => (
            <ClassicPendingRow key={characterKey(entity)} character={entity} status={status} />
          ))}
        </tbody>
      </table>
      {ladder.hasNoResults && <LadderNoResults />}
      <Pager label="Ladder pages" pagination={ladder.pagination} pageSize={ladder.pageSize} />
    </section>
  );
}
