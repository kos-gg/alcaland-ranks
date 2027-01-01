import { useSyncedCharacter } from '@/games/wow/hooks/useSyncedCharacter.ts';
import {
  characterKeys,
  fetchCharacter,
  syncCharacter,
} from '@/games/wow/retail/api/character-api.ts';
import { EntityRef } from '@/games/wow/retail/api/wow-entity-api.ts';
import { toSyncFailure } from '@/games/wow/retail/model/character-search.ts';

export const useCharacter = (character: EntityRef) =>
  useSyncedCharacter(character, {
    keys: characterKeys,
    fetch: fetchCharacter,
    sync: syncCharacter,
    toFailure: toSyncFailure,
  });
