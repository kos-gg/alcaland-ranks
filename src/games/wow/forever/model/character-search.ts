import { REGIONS, regionLabel } from '@/games/wow/constants/regions.ts';
import {
  SyncFailure,
  displayName,
  toSyncFailure as toFailure,
} from '@/games/wow/model/character-sync.ts';
import { restOf } from '@/games/wow/model/realm-match.ts';
import { FoundCharacter } from '@/games/wow/forever/api/character-api.ts';
import { CharacterRef, NOT_FOUND_HINT, characterKey } from '@/games/wow/forever/model/character.ts';

export interface CharacterOption extends FoundCharacter {
  isSaved: boolean;
}

interface CharacterSearch {
  name: string;
  surname: string | null;
  typedRegion: string;
  region: string | null;
}

const findRegion = (typed: string) =>
  REGIONS.find(({ value, label }) =>
    [value, label.toLowerCase()].some((name) => name.startsWith(typed.toLowerCase())),
  );

export const parseSearch = (text: string): CharacterSearch => {
  const [name, ...rest] = text.trimStart().split(/[\s-]+/);
  const words = rest.filter(Boolean);
  const lastWord = words[words.length - 1];
  const region = words.length > 1 ? findRegion(lastWord) : undefined;
  return {
    name,
    surname: rest.length > 0 ? (region ? words.slice(0, -1) : words).join(' ') : null,
    typedRegion: region ? lastWord : '',
    region: region && lastWord.length === region.value.length ? region.value : null,
  };
};

export const nextRegion = ({ typedRegion, region }: CharacterSearch): string => {
  if (region === null) return (findRegion(typedRegion) ?? REGIONS[0]).value;
  const index = REGIONS.findIndex(({ value }) => value === region);
  return REGIONS[(index + 1) % REGIONS.length].value;
};

export const completeRegion = (text: string): string => {
  const search = parseSearch(text);
  if (!search.surname || search.region) return '';
  const label = regionLabel(nextRegion(search));
  if (!search.typedRegion) return /[\s-]$/.test(text) ? label : `-${label}`;
  return restOf(label, search.typedRegion) ?? '';
};

export const toFullName = ({ name, surname }: Pick<CharacterRef, 'name' | 'surname'>): string =>
  `${displayName(name)} ${displayName(surname)}`;

export const toSearchText = (character: CharacterRef): string =>
  `${toFullName(character)}-${regionLabel(character.region)}`;

export const toCharacterOptions = (
  saved: FoundCharacter[],
  { name, surname }: CharacterSearch,
): CharacterOption[] => {
  const savedOptions = saved.map((character) => ({ ...character, isSaved: true }));
  if (!surname) return savedOptions;

  const savedKeys = new Set(saved.map(characterKey));
  const lookUps = REGIONS.map(({ value }) => ({ name, surname, region: value, isSaved: false }));
  return [...savedOptions, ...lookUps.filter((option) => !savedKeys.has(characterKey(option)))];
};

export const formatItemLevel = (itemLevel: number): string => (itemLevel ? `${itemLevel}` : '–');

export const toSyncFailure = (error: Error): SyncFailure =>
  toFailure(error, {
    NOT_FOUND: `Character not found. ${NOT_FOUND_HINT}`,
    ENTITY_WITHOUT_DATA:
      'Blizzard no longer has this character. It may have been renamed or deleted.',
  });
