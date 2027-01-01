import { useSyncedCharacter } from '@/games/wow/hooks/useSyncedCharacter.ts';
import {
  characterKeys,
  fetchCharacter,
  syncCharacter,
} from '@/games/wow/forever/api/character-api.ts';
import { CharacterRef } from '@/games/wow/forever/model/character.ts';
import { toSyncFailure } from '@/games/wow/forever/model/character-search.ts';

export const useCharacter = (character: CharacterRef) =>
  useSyncedCharacter(character, {
    keys: characterKeys,
    fetch: fetchCharacter,
    sync: syncCharacter,
    toFailure: toSyncFailure,
  });
