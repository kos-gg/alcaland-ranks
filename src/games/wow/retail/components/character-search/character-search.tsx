import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { EntityRef, entityKey } from '@/games/wow/retail/api/wow-entity-api.ts';
import { characterKeys, searchCharacters } from '@/games/wow/retail/api/character-api.ts';
import { regionLabel } from '@/games/wow/constants/regions.ts';
import { ClassIcon } from '@/games/wow/components/character-search/class-icon.tsx';
import { ClassName } from '@/games/wow/components/character-search/class-name.tsx';
import { getScoreClass, toRealmLabel } from '@/games/wow/retail/utils.ts';
import { useCharacterMatches } from '@/games/wow/hooks/useCharacterMatches.ts';
import { displayName, isSearchable } from '@/games/wow/model/character-sync.ts';
import {
  completeRealm,
  parseSearch,
  toCharacterOptions,
  toSearchText,
} from '@/games/wow/retail/model/character-search.ts';
import { CharacterPopup } from './character-popup.tsx';
import '@/features/views/components/shared/form-controls.css';
import '@/games/wow/components/character-search/character-search.css';

export const CharacterSearch = () => {
  const [text, setText] = useState('');
  const [isListOpen, setIsListOpen] = useState(false);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [opened, setOpened] = useState<EntityRef | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const optionId = (index: number) => `${listId}-${index}`;

  const search = parseSearch(text);
  const { matches, isSearching, hasFailed } = useCharacterMatches(search.name, {
    toKey: characterKeys.search,
    search: searchCharacters,
  });
  const offersRealm = search.realm === null;
  const isWaiting = offersRealm && isSearching;
  const options = toCharacterOptions(matches, search);
  const rowCount = options.length + (offersRealm ? 1 : 0);
  const isOpen = isListOpen && isSearchable(search.name) && search.realm !== '';
  const firstIndex = options[0]?.needsRegion ? null : 0;
  const activeIndex = isWaiting || rowCount === 0 ? null : (pickedIndex ?? firstIndex);
  const suggested = isOpen && search.realm ? options[activeIndex ?? 0] : undefined;
  const completion = suggested
    ? completeRealm(search.realm ?? '', suggested, pickedIndex !== null)
    : '';

  useEffect(() => {
    if (isOpen && activeIndex !== null) {
      listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, activeIndex]);

  const openList = () => {
    setOpened(null);
    setIsListOpen(true);
    setPickedIndex(null);
  };

  const closeList = () => {
    setIsListOpen(false);
    setPickedIndex(null);
  };

  const pick = (index: number) => {
    if (index === options.length) {
      setText(`${search.name}-`);
      setPickedIndex(null);
      return;
    }
    closeList();
    setText(toSearchText(options[index]));
    setOpened(options[index]);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) return openList();
      if (isWaiting || rowCount === 0) return;
      const isDown = e.key === 'ArrowDown';
      const from = activeIndex ?? (isDown ? -1 : rowCount);
      setPickedIndex((from + (isDown ? 1 : -1) + rowCount) % rowCount);
    } else if (e.key === 'Enter' && isOpen && activeIndex !== null) {
      e.preventDefault();
      pick(activeIndex);
    } else if ((e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) && completion) {
      e.preventDefault();
      setText(text + completion);
      setPickedIndex(null);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeList();
    }
  };

  const optionProps = (index: number) => ({
    id: optionId(index),
    role: 'option',
    'aria-selected': index === activeIndex,
    onClick: () => pick(index),
    onMouseMove: () => setPickedIndex(index),
  });

  const emptyText = isWaiting
    ? 'Searching…'
    : !offersRealm
      ? 'No realms found'
      : hasFailed
        ? "The search isn't working right now"
        : 'No characters found';

  return (
    <div className="character-search">
      <Search className="character-search-icon" aria-hidden={true} />
      <input
        ref={inputRef}
        className="form-input character-search-input"
        type="text"
        role="combobox"
        aria-label="Look up a character"
        aria-expanded={isOpen}
        aria-autocomplete="both"
        aria-controls={listId}
        aria-activedescendant={isOpen && activeIndex !== null ? optionId(activeIndex) : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="Character or character-realm"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          openList();
        }}
        onClick={() => !opened && openList()}
        onBlur={closeList}
        onKeyDown={handleKeyDown}
      />
      <div className="character-search-completion" aria-hidden={true}>
        <span className="character-search-typed">{text}</span>
        {search.realm === '' ? 'realm' : completion}
      </div>

      {isOpen && (
        <div className="character-search-popup" onMouseDown={(e) => e.preventDefault()}>
          {options.length === 0 && (
            <p className="character-search-empty" role="status">
              {emptyText}
            </p>
          )}
          <ul ref={listRef} id={listId} role="listbox" aria-label="Characters">
            {options.map((option, index) => (
              <li
                key={entityKey(option)}
                className="character-search-option"
                {...optionProps(index)}
              >
                <ClassIcon characterClass={option.summary?.class} />
                <ClassName name={displayName(option.name)} characterClass={option.summary?.class} />
                {!!option.summary?.score && (
                  <span
                    className={`character-search-fact num ${getScoreClass(option.summary.score)}`}
                  >
                    +{option.summary.score.toLocaleString()}
                  </span>
                )}
                <span className="character-search-place">
                  {toRealmLabel(option.realm, option.region)}
                </span>
                <span className="character-search-region">{regionLabel(option.region)}</span>
              </li>
            ))}
            {offersRealm && (
              <li
                className="character-search-option character-search-option--more"
                {...optionProps(options.length)}
              >
                Not listed? Search it: name-realm-region
              </li>
            )}
          </ul>
        </div>
      )}

      {opened && (
        <CharacterPopup
          character={opened}
          onClose={() => setOpened(null)}
          onClosed={() => inputRef.current?.focus()}
        />
      )}
    </div>
  );
};
