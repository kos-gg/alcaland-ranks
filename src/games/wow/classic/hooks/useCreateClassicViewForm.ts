import { useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { useCreateWowLadder } from '@/games/wow/hooks/useCreateWowLadder.ts';
import {
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/classic/model/character.ts';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { CreateMode } from '@/games/wow/model/create-mode.ts';
import { useCharacterRows } from '@/games/wow/classic/hooks/useCharacterRows.ts';

export function useCreateClassicViewForm(
  onClose: () => void,
  onCreateView: (view: View) => void,
  startContents: CreateMode = 'characters',
) {
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
  const [contents, setContents] = useState<CreateMode>(startContents);
  const isGuild = contents === 'guild';
  const characterRows = useCharacterRows(mode, isGuild);
  const form = useCreateWowLadder({
    onClose,
    onCreateView,
    isGuild,
    characterRows,
    formatRow: formatCharacterName,
    notFoundHint: NOT_FOUND_HINT,
    toLadder: (rows) => ({
      entities: rows.map((row) => toEntityRequest(toCharacterRef(row), mode)),
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode, isGuild },
    }),
  });

  // Each mode has its own realms, so the characters of one can't stay in the other.
  const selectMode = (next: ClassicMode) => {
    if (next === mode) return;
    setMode(next);
    form.restart();
  };

  const selectContents = (next: CreateMode) => {
    if (next === contents) return;
    setContents(next);
    form.restart();
  };

  return { ...form, mode, selectMode, contents, selectContents };
}
