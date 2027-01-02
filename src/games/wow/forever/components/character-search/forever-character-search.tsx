import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { regionLabel } from '@/games/wow/constants/regions.ts';
import { ClassIcon } from '@/games/wow/components/character-search/class-icon.tsx';
import { ClassName } from '@/games/wow/components/character-search/class-name.tsx';
import { useCharacterMatches } from '@/games/wow/hooks/useCharacterMatches.ts';
import { displayName, isSearchable } from '@/games/wow/model/character-sync.ts';
import { characterKeys, searchCharacters } from '@/games/wow/forever/api/character-api.ts';
import { CharacterRef, characterKey } from '@/games/wow/forever/model/character.ts';
import {
  completeRegion,
  nextRegion,
  parseSearch,
  toCharacterOptions,
  toFullName,
  toSearchText,
} from '@/games/wow/forever/model/character-search.ts';
import { ForeverCharacterPopup } from './forever-character-popup.tsx';
import '@/features/views/components/shared/form-controls.css';
import '@/games/wow/components/character-search/character-search.css';
import './forever-character-search.css';

const ADD_SURNAME = 'add-surname';

export const ForeverCharacterSearch = () => {
  const [text, setText] = useState('');
  const [isListOpen, setIsListOpen] = useState(false);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [opened, setOpened] = useState<CharacterRef | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const optionId = (index: number) => `${listId}-${index}`;

  const search = parseSearch(text);
  const searchText = [search.name, search.surname].filter(Boolean).join(' ');
  const { matches, isSearching, hasFailed } = useCharacterMatches(searchText, {
    toKey: characterKeys.search,
    search: searchCharacters,
  });
  const options = toCharacterOptions(matches, search);
  const rowKeys = options.map(characterKey);
  if (search.surname === null) rowKeys.push(ADD_SURNAME);

  const lookUp = options.find((option) => !option.isSaved);
  const lookUpName = lookUp && toFullName(lookUp);

  const isOpen = isListOpen && isSearchable(searchText);
  const pickedIndex = pickedKey === null ? -1 : rowKeys.indexOf(pickedKey);
  const { name, surname, region } = search;
  const firstIndex = matches.length > 0 ? 0 : -1;
  const typedIndex =
    surname && region ? rowKeys.indexOf(characterKey({ name, surname, region })) : firstIndex;
  const activeIndex = pickedIndex >= 0 ? pickedIndex : typedIndex;

  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      listRef.current
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, activeIndex]);

  const openList = () => {
    setOpened(null);
    setIsListOpen(true);
    setPickedKey(null);
  };

  const closeList = () => {
    setIsListOpen(false);
    setPickedKey(null);
  };

  const pick = (index: number) => {
    if (rowKeys[index] === ADD_SURNAME) {
      setText(`${displayName(search.name)} `);
      setPickedKey(null);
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
      if (rowKeys.length === 0) return;
      const isDown = e.key === 'ArrowDown';
      const from = activeIndex >= 0 || isDown ? activeIndex : rowKeys.length;
      setPickedKey(rowKeys[(from + (isDown ? 1 : -1) + rowKeys.length) % rowKeys.length]);
    } else if (e.key === 'Enter' && isOpen && activeIndex >= 0) {
      e.preventDefault();
      pick(activeIndex);
    } else if ((e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) && isOpen && surname) {
      e.preventDefault();
      setText(toSearchText({ name, surname, region: nextRegion(search) }));
      setPickedKey(null);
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
    onMouseMove: () => setPickedKey(rowKeys[index]),
  });

  const emptyText = isSearching
    ? 'Searching…'
    : hasFailed
      ? "The search isn't working right now"
      : 'No saved characters with that name';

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
        aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="Name and surname"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          openList();
        }}
        onClick={() => !opened && openList()}
        onBlur={closeList}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <div className="character-search-completion" aria-hidden={true}>
          <span className="character-search-typed">{text}</span>
          {completeRegion(text)}
        </div>
      )}

      {isOpen && (
        <div className="character-search-popup" onMouseDown={(e) => e.preventDefault()}>
          {options.length === 0 && (
            <p className="character-search-empty" role="status">
              {emptyText}
            </p>
          )}
          <ul ref={listRef} id={listId} role="listbox" aria-label="Characters">
            {options.map(
              (option, index) =>
                option.isSaved && (
                  <li
                    key={rowKeys[index]}
                    className="character-search-option forever-search-option"
                    {...optionProps(index)}
                  >
                    <ClassIcon characterClass={option.summary?.characterClass} />
                    <ClassName
                      name={toFullName(option)}
                      characterClass={option.summary?.characterClass}
                    />
                    {option.summary && (
                      <>
                        <span className="character-search-fact">Lvl {option.summary.level}</span>
                        <span className="character-search-place forever-search-ruleset">
                          {option.summary.ruleset}
                        </span>
                      </>
                    )}
                    <span className="character-search-region">{regionLabel(option.region)}</span>
                  </li>
                ),
            )}
            {lookUpName && (
              <li className="forever-search-look-up" role="group" aria-label={lookUpName}>
                <span className="forever-search-look-up-name">{lookUpName}</span>
                <span className="forever-search-regions">
                  {options.map(
                    (option, index) =>
                      !option.isSaved && (
                        <span
                          key={rowKeys[index]}
                          className="forever-search-region"
                          aria-label={`${lookUpName} (${regionLabel(option.region)})`}
                          {...optionProps(index)}
                        >
                          {regionLabel(option.region)}
                        </span>
                      ),
                  )}
                </span>
              </li>
            )}
            {search.surname === null && (
              <li
                className="character-search-option character-search-option--more"
                {...optionProps(options.length)}
              >
                Not listed? Search it: name surname-region
              </li>
            )}
          </ul>
          {surname && (
            <p className="forever-search-hint">Tab changes the region, or type it: -EU, -NA…</p>
          )}
        </div>
      )}

      {opened && (
        <ForeverCharacterPopup
          character={opened}
          onClose={() => setOpened(null)}
          onClosed={() => inputRef.current?.focus()}
        />
      )}
    </div>
  );
};
