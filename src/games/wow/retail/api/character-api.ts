import { serviceGet, serviceRequest } from '@/shared/api/httpClient.ts';
import { EntityRef, entityKey } from '@/games/wow/retail/api/wow-entity-api.ts';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';

export type CharacterProfile = Omit<WowProfile, 'alias' | 'quantile' | 'mythicPlusRecentRuns'> & {
  quantile: number | null;
  mythicPlusRecentRuns?: WowProfile['mythicPlusRecentRuns'] | null;
};

export interface SyncedCharacter {
  data: CharacterProfile;
  lastSyncedAt: string;
}

export const characterKeys = {
  searches: () => ['characterSearch'] as const,
  search: (name: string) => ['characterSearch', name] as const,
  data: (character: EntityRef) => ['character', entityKey(character)] as const,
};

export const searchCharacters = async (name: string, signal: AbortSignal): Promise<EntityRef[]> => {
  const params = new URLSearchParams({ game: 'wow', name });
  const { records } = await serviceGet<{ records: EntityRef[] }>(
    `/entities/search?${params}`,
    signal,
  );
  return records;
};

export const fetchCharacter = (
  { name, region, realm }: EntityRef,
  signal: AbortSignal,
): Promise<SyncedCharacter> => {
  const params = new URLSearchParams({ game: 'wow', name, region, realm });
  return serviceGet<SyncedCharacter>(`/entities/data?${params}`, signal);
};

export const syncCharacter = ({ name, region, realm }: EntityRef): Promise<SyncedCharacter> =>
  serviceRequest<SyncedCharacter>('POST', '/entities/sync', {
    game: 'WOW',
    entity: { type: 'wow', name, region, realm },
  });
