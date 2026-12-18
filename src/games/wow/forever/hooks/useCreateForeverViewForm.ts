import { useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { useCreateWowLadder } from '@/games/wow/hooks/useCreateWowLadder.ts';
import {
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/forever/model/character.ts';
import { toEntityRequest, toGuildRequest } from '@/games/wow/forever/api/forever-entity-api.ts';
import { useCharacterRows } from '@/games/wow/forever/hooks/useCharacterRows.ts';
import { CreateMode } from '@/games/wow/components/create-mode-toggle.tsx';

const GUILD_EXTRA_ARGUMENTS: ViewExtraArguments = { type: 'wow', isGuild: true };
const GUILD_NOT_FOUND_HINT = 'Check the name and region.';

export function useCreateForeverViewForm(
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
    formatRow: isGuild ? (row) => row.name.trim() : formatCharacterName,
    notFoundHint: isGuild ? GUILD_NOT_FOUND_HINT : NOT_FOUND_HINT,
    toLadder: (rows) => ({
      entities: rows.map(toCharacterRef).map(isGuild ? toGuildRequest : toEntityRequest),
      game: 'WOW_FOREVER',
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
