import { serviceGet, serviceRequest } from '@/shared/api/httpClient.ts';
import { SyncedCharacter } from '@/games/wow/hooks/useSyncedCharacter.ts';
import { ForeverProfile } from '@/games/wow/forever/api/forever-types.ts';
import { CharacterRef, characterKey } from '@/games/wow/forever/model/character.ts';

export interface FoundCharacter extends CharacterRef {
  summary?: { characterClass: string; level: number; ruleset: string } | null;
}

export const characterKeys = {
  searches: () => ['characterSearch', 'wow-forever'] as const,
  search: (text: string) => ['characterSearch', 'wow-forever', text] as const,
  data: (character: CharacterRef) => ['character', 'wow-forever', characterKey(character)] as const,
};

export const searchCharacters = async (
  text: string,
  signal: AbortSignal,
): Promise<FoundCharacter[]> => {
  const params = new URLSearchParams({ game: 'wow_forever', name: text });
  const { records } = await serviceGet<{ records: FoundCharacter[] }>(
    `/entities/search?${params}`,
    signal,
  );
  return records;
};

export const fetchCharacter = (
  { name, surname, region }: CharacterRef,
  signal: AbortSignal,
): Promise<SyncedCharacter<ForeverProfile>> => {
  const params = new URLSearchParams({ game: 'wow_forever', name, surname, region });
  return serviceGet<SyncedCharacter<ForeverProfile>>(`/entities/data?${params}`, signal);
};

export const syncCharacter = ({
  name,
  surname,
  region,
}: CharacterRef): Promise<SyncedCharacter<ForeverProfile>> =>
  serviceRequest<SyncedCharacter<ForeverProfile>>('POST', '/entities/sync', {
    game: 'WOW_FOREVER',
    entity: { type: 'wow_forever', name, surname, region },
  });
