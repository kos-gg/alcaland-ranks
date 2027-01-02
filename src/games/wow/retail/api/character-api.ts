import { serviceGet, serviceRequest } from '@/shared/api/httpClient.ts';
import { SyncedCharacter } from '@/games/wow/hooks/useSyncedCharacter.ts';
import { EntityRef, entityKey } from '@/games/wow/retail/api/wow-entity-api.ts';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';

export type CharacterProfile = Omit<WowProfile, 'alias' | 'quantile' | 'mythicPlusRecentRuns'> & {
  quantile: number | null;
  mythicPlusRecentRuns?: WowProfile['mythicPlusRecentRuns'] | null;
};

export interface FoundCharacter extends EntityRef {
  summary?: { class: string; score: number } | null;
}

export const characterKeys = {
  searches: () => ['characterSearch', 'wow'] as const,
  search: (name: string) => ['characterSearch', 'wow', name] as const,
  data: (character: EntityRef) => ['character', 'wow', entityKey(character)] as const,
};

export const searchCharacters = async (
  name: string,
  signal: AbortSignal,
): Promise<FoundCharacter[]> => {
  const params = new URLSearchParams({ game: 'wow', name });
  const { records } = await serviceGet<{ records: FoundCharacter[] }>(
    `/entities/search?${params}`,
    signal,
  );
  return records;
};

export const fetchCharacter = (
  { name, region, realm }: EntityRef,
  signal: AbortSignal,
): Promise<SyncedCharacter<CharacterProfile>> => {
  const params = new URLSearchParams({ game: 'wow', name, region, realm });
  return serviceGet<SyncedCharacter<CharacterProfile>>(`/entities/data?${params}`, signal);
};

export const syncCharacter = ({
  name,
  region,
  realm,
}: EntityRef): Promise<SyncedCharacter<CharacterProfile>> =>
  serviceRequest<SyncedCharacter<CharacterProfile>>('POST', '/entities/sync', {
    game: 'WOW',
    entity: { type: 'wow', name, region, realm },
  });
