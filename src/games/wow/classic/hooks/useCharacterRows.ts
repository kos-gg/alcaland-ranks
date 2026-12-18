import { useState } from 'react';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { useEntityRows } from '@/features/views/hooks/useEntityRows.ts';
import {
  CharacterRef,
  characterKey,
  isCompleteCharacter,
} from '@/games/wow/classic/model/character.ts';
import { verifyCharacter, verifyGuild } from '@/games/wow/classic/api/classic-entity-api.ts';

/** The characters being added to a ladder of `mode`, or the one guild it follows. */
export const useCharacterRows = (mode: ClassicMode, isGuild = false) => {
  const [trackedViewIds, setTrackedViewIds] = useState<Record<string, string | null>>({});

  const verifyGuildRow = async (row: CharacterRef) => {
    const { result, viewId } = await verifyGuild(row, mode);
    setTrackedViewIds((prev) => ({ ...prev, [characterKey(row)]: viewId }));
    return result;
  };

  const entityRows = useEntityRows<CharacterRef>({
    emptyFields: () => ({ name: '', realm: '', region: 'eu' }),
    keyOf: (row) => (isCompleteCharacter(row) ? characterKey(row) : null),
    isBlank: ({ name, realm }) => !name.trim() && !realm,
    verify: isGuild ? verifyGuildRow : (row) => verifyCharacter(row, mode),
    growsOnVerify: !isGuild,
  });

  const guild = isGuild ? entityRows.addedRows[0] : undefined;

  return {
    ...entityRows,
    trackedViewId: (guild && trackedViewIds[characterKey(guild)]) ?? null,
    recheckGuild: async () => guild && verifyGuildRow(guild),
  };
};
