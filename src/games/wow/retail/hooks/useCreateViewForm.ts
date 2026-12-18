import { useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { useCreateWowLadder } from '@/games/wow/hooks/useCreateWowLadder.ts';
import { toEntity, useCharacterRows } from '@/games/wow/retail/hooks/useCharacterRows.ts';
import { NOT_FOUND_HINT } from '@/games/wow/retail/utils.ts';
import { CreateMode } from '@/games/wow/model/create-mode.ts';

const GUILD_EXTRA_ARGUMENTS: ViewExtraArguments = { type: 'wow', isGuild: true };

export function useCreateViewForm(
  onClose: () => void,
  onCreateView: (view: View) => void,
  startMode: CreateMode = 'characters',
) {
  const [mode, setMode] = useState<CreateMode>(startMode);
  const isGuild = mode === 'guild';
  const characterRows = useCharacterRows(isGuild);
  const form = useCreateWowLadder({
    onClose,
    onCreateView,
    isGuild,
    characterRows,
    formatRow: (row) => row.name.trim(),
    notFoundHint: NOT_FOUND_HINT,
    toLadder: (rows) => ({
      entities: rows.map((row) => ({ type: 'wow', ...toEntity(row) })),
      game: 'WOW',
      extraArguments: isGuild ? GUILD_EXTRA_ARGUMENTS : null,
    }),
  });

  const selectMode = (next: CreateMode) => {
    if (next === mode) return;
    setMode(next);
    form.restart();
  };

  return { ...form, mode, selectMode };
}
