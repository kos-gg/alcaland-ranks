import { useMemo } from 'react';
import { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { Pager } from '@/features/views/components/shared/pager.tsx';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/forever/model/character.ts';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import { DEFAULT_SORT, buildLadder, sortLadder } from '@/games/wow/forever/model/ladder.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { NameSearch } from '@/features/views/components/shared/name-search.tsx';
import { LadderToolbar } from '@/games/wow/components/ladder-toolbar.tsx';
import { LadderNoResults } from '@/games/wow/components/ladder-no-results.tsx';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceFilterImage } from '@/games/wow/race-images.ts';
import { useLadderFilters } from '@/games/wow/hooks/useLadderFilters.ts';
import { IconFilter } from '@/games/wow/components/icon-filter.tsx';
import { SortHeader } from '@/games/wow/components/sort-header.tsx';
import { nextSort } from '@/games/wow/column-sort.ts';
import { ForeverLadderRow } from './forever-ladder-row.tsx';
import { ForeverPendingRow } from './forever-pending-row.tsx';
import './forever-ladder.css';

const uniqueSorted = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

const matchesSearch = (character: ForeverCharacter, search: string) =>
  matchesName(formatCharacterName(character), search);

interface ForeverLadderProps {
  characters: ForeverCharacter[];
  cachedCharacters: ForeverCharacter[];
  pending: PendingEntity<CharacterRef>[];
  /** False for a ladder to look at only: its rows open no panel. */
  expandable?: boolean;
}

export function ForeverLadder({
  characters,
  cachedCharacters,
  pending,
  expandable = true,
}: Readonly<ForeverLadderProps>) {
  const entries = useMemo(
    () => buildLadder(characters, cachedCharacters),
    [characters, cachedCharacters],
  );
  // The options come from the ladder itself, so there is no list of classes or races to keep up.
  const classOptions = useMemo(
    () => uniqueSorted(characters.map((c) => c.characterClass)),
    [characters],
  );
  const raceOptions = useMemo(() => uniqueSorted(characters.map((c) => c.race)), [characters]);
  const ladder = useLadderFilters({
    entries,
    pending,
    classOptions,
    raceOptions,
    matchesSearch,
    pendingName: formatCharacterName,
    initialSort: DEFAULT_SORT,
    sortRows: sortLadder,
    nextSort,
  });

  return (
    <section className="forever-ladder" aria-label="Ladder">
      <LadderToolbar
        search={
          <NameSearch label="Search character" value={ladder.search} onChange={ladder.setSearch} />
        }
        onClear={ladder.clearFilters}
      >
        <IconFilter
          label="Class"
          options={classOptions}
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
      <div className="forever-ladder-cols">
        <span className="eyebrow">Character</span>
        <SortHeader
          label="iLvl"
          sortKey="ilvl"
          sort={ladder.sort}
          onSort={ladder.sortBy}
          className="forever-col-ilvl"
        />
        <SortHeader
          label="Level"
          sortKey="level"
          sort={ladder.sort}
          onSort={ladder.sortBy}
          className="forever-col-level"
        />
        <span className="forever-col-chevron" aria-hidden={true} />
      </div>
      <ol className="forever-ladder-rows">
        {ladder.pageItems.map(({ entry, position }) => (
          <ForeverLadderRow
            key={characterKey(entry.character)}
            position={position}
            entry={entry}
            expandable={expandable}
          />
        ))}
        {ladder.visiblePending.map(({ entity, status }) => (
          <ForeverPendingRow key={characterKey(entity)} character={entity} status={status} />
        ))}
      </ol>
      {ladder.hasNoResults && <LadderNoResults />}
      <Pager label="Ladder pages" pagination={ladder.pagination} pageSize={ladder.pageSize} />
    </section>
  );
}
