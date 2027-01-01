import { formatDistance } from 'date-fns';
import { ApiError } from '@/shared/api/ApiError.ts';
import { regionLabel } from '@/games/wow/constants/regions.ts';
import { matchRealms, restOf } from '@/games/wow/model/realm-match.ts';
import { EntityRef, entityKey } from '@/games/wow/retail/api/wow-entity-api.ts';
import { realmsOf, toRealmLabel } from '@/games/wow/retail/utils.ts';

const MIN_SEARCH_LENGTH = 2;
const MINUTE_MS = 60_000;
const FRESH_MS = 15 * MINUTE_MS;
const MAX_REALM_OPTIONS = 3;

export const isSearchable = (name: string): boolean => name.trim().length >= MIN_SEARCH_LENGTH;

export const displayName = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

export const isFresh = (lastSyncedAt: string, now: number): boolean =>
  now - Date.parse(lastSyncedAt) < FRESH_MS;

export const formatUpdated = (lastSyncedAt: string, now: number): string =>
  now - Date.parse(lastSyncedAt) < MINUTE_MS
    ? 'Updated just now'
    : `Updated ${formatDistance(lastSyncedAt, now)} ago`;

export interface CharacterOption extends EntityRef {
  label: string;
  needsRegion: boolean;
}

const toOption = (character: EntityRef): CharacterOption => ({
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
  saved: EntityRef[],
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

export interface SyncFailure {
  message: string;
  canRetry: boolean;
}

const FAILURES: Record<string, SyncFailure> = {
  NOT_FOUND: {
    message: 'Character not found. Check the name, realm and region.',
    canRetry: false,
  },
  ENTITY_WITHOUT_DATA: {
    message: 'The character exists, but Raider.IO has no data for it.',
    canRetry: false,
  },
  ENTITY_ALREADY_SYNCING: {
    message: 'Someone is already updating this character. Try again in a few seconds.',
    canRetry: true,
  },
  TOO_MANY_ENTITY_SYNCS: {
    message: 'Too many updates right now. Try again in a moment.',
    canRetry: true,
  },
  THIRD_PARTY_UNAVAILABLE: {
    message: "Couldn't update the character. Try again later.",
    canRetry: true,
  },
  TOO_MANY_REQUESTS: { message: 'Too many requests. Wait a minute.', canRetry: true },
};

const UNKNOWN_FAILURE: SyncFailure = {
  message: 'Something went wrong. Try again.',
  canRetry: true,
};

export const toSyncFailure = (error: Error): SyncFailure =>
  (error instanceof ApiError && error.code && FAILURES[error.code]) || UNKNOWN_FAILURE;
