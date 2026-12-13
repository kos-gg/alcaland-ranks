import { FormEvent, useState } from 'react';
import { useSubmitLadder } from '@/games/wow/hooks/useSubmitLadder.ts';
import { View } from '@/features/views/model/view.ts';
import { ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { formatDuplicateMessage, formatNotFoundMessage } from '@/features/views/utils.ts';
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

export function useCreateForeverViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<CreateMode>('characters');

  const isGuild = mode === 'guild';
  const {
    rows,
    updateRow,
    verifyRow,
    removeRow,
    reset,
    addedRows,
    notFoundRows,
    duplicate,
    isReady,
    trackedViewId,
    recheckGuild,
  } = useCharacterRows(isGuild);
  const { submit, submitError, clearSubmitError, isSubmitting, isAlreadyOwned, submitLabel } =
    useSubmitLadder({
      onClose,
      onCreateView,
      trackedViewId,
      recheckGuild,
    });

  const selectMode = (next: CreateMode) => {
    if (next === mode) return;
    setMode(next);
    reset();
    clearSubmitError();
  };

  const addedCharacters = addedRows.map(toCharacterRef);
  const ladderName = isGuild ? (addedCharacters[0]?.name.trim() ?? '') : name;

  const formatRow = isGuild ? (row: { name: string }) => row.name.trim() : formatCharacterName;
  const errorMessage =
    formatDuplicateMessage(duplicate && formatRow(duplicate)) ??
    formatNotFoundMessage(
      notFoundRows.map(formatRow),
      isGuild ? GUILD_NOT_FOUND_HINT : NOT_FOUND_HINT,
    ) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !isAlreadyOwned;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const extraArguments = isGuild ? GUILD_EXTRA_ARGUMENTS : null;

    await submit({
      name: ladderName,
      entities: addedCharacters.map(isGuild ? toGuildRequest : toEntityRequest),
      game: 'WOW_FOREVER',
      extraArguments,
    });
  };

  return {
    name,
    setName,
    mode,
    selectMode,
    rows,
    canSubmit,
    errorMessage,
    trackedViewId,
    isAlreadyOwned,
    submitLabel,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  };
}
