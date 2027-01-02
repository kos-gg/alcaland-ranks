import { regionLabel } from '@/games/wow/constants/regions.ts';
import {
  SyncFailure,
  displayName,
  toSyncFailure as toFailure,
} from '@/games/wow/model/character-sync.ts';
import { matchRealms, restOf } from '@/games/wow/model/realm-match.ts';
import { FoundCharacter } from '@/games/wow/retail/api/character-api.ts';
import { EntityRef, entityKey } from '@/games/wow/retail/api/wow-entity-api.ts';
import { realmsOf, toRealmLabel } from '@/games/wow/retail/utils.ts';

const MAX_REALM_OPTIONS = 3;

export interface CharacterOption extends FoundCharacter {
  label: string;
  needsRegion: boolean;
}

const toOption = (character: FoundCharacter): CharacterOption => ({
  ...character,
  label: `${toRealmLabel(character.realm, character.region)} (${regionLabel(character.region)})`,
  needsRegion: false,
});

const REALMS = ['eu', 'us']
  .flatMap((region) =>
    realmsOf(region).map(({ slug }) => toOption({ name: '', region, realm: slug })),
  )
  .sort((a, b) => a.label.localeCompare(b.label));

export const parseSearch = (text: string): { name: string; realm: string | null } => {
  const [name, ...realm] = text.split('-');
  return {
    name: name.trim(),
    realm: realm.length > 0 ? realm.join('-').replace(/-us$/i, '-na') : null,
  };
};

const isInBothRegions = ({ realm, region }: EntityRef, realms: EntityRef[]): boolean =>
  realms.some(
    (other) =>
      other.region !== region &&
      toRealmLabel(other.realm, other.region) === toRealmLabel(realm, region),
  );

export const toSearchText = ({ name, realm, region }: EntityRef): string =>
  `${displayName(name)}-${toRealmLabel(realm, region)}-${regionLabel(region)}`;

export const toCharacterOptions = (
  saved: FoundCharacter[],
  { name, realm }: ReturnType<typeof parseSearch>,
): CharacterOption[] => {
  if (realm === null) return saved.map(toOption);
  if (realm === '') return [];

  const sameName = saved.filter((c) => c.name.toLowerCase() === name.toLowerCase());
  const savedOptions = matchRealms(sameName.map(toOption), realm);
  const savedKeys = new Set(savedOptions.map(entityKey));
  const realms = matchRealms(REALMS, realm);
  const otherOptions = realms
    .map((option) => ({ ...option, name, needsRegion: isInBothRegions(option, realms) }))
    .filter((option) => !savedKeys.has(entityKey(option)));
  return [...savedOptions, ...otherOptions].slice(0, MAX_REALM_OPTIONS);
};

export const completeRealm = (
  typed: string,
  { realm, region, needsRegion }: CharacterOption,
  isPicked: boolean,
): string => {
  const regionPart = `-${regionLabel(region)}`;
  const rest = restOf(`${toRealmLabel(realm, region)}${regionPart}`, typed)?.toLowerCase() ?? '';
  if (!rest.endsWith(regionPart.toLowerCase()) || (needsRegion && isPicked)) return rest;
  return rest.slice(0, -regionPart.length) + (needsRegion ? '-' : '');
};

export const toSyncFailure = (error: Error): SyncFailure =>
  toFailure(error, {
    NOT_FOUND: 'Character not found. Check the name, realm and region.',
    ENTITY_WITHOUT_DATA: 'The character exists, but Raider.IO has no data for it.',
  });
