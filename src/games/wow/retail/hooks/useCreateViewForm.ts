import { FormEvent, useState } from 'react';
import { useSubmitLadder } from '@/games/wow/hooks/useSubmitLadder.ts';
import { View } from '@/features/views/model/view.ts';
import { ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { toEntity, useCharacterRows } from '@/games/wow/retail/hooks/useCharacterRows.ts';
import { formatDuplicateMessage, formatNotFoundMessage } from '@/features/views/utils.ts';
import { NOT_FOUND_HINT } from '@/games/wow/retail/utils.ts';
import { CreateMode } from '@/games/wow/components/create-mode-toggle.tsx';

const GUILD_EXTRA_ARGUMENTS: ViewExtraArguments = { type: 'wow', isGuild: true };

export function useCreateViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<CreateMode>('characters');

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
  } = useCharacterRows(mode === 'guild');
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

  const guild = mode === 'guild' ? addedRows[0] : undefined;
  const ladderName = mode === 'guild' ? (guild?.name.trim() ?? '') : name;

  const errorMessage =
    formatDuplicateMessage(duplicate && duplicate.name.trim()) ??
    formatNotFoundMessage(
      notFoundRows.map((r) => r.name.trim()),
      NOT_FOUND_HINT,
    ) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !isAlreadyOwned;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const extraArguments = mode === 'guild' ? GUILD_EXTRA_ARGUMENTS : null;

    await submit({
      name: ladderName,
      entities: addedRows.map((row) => ({ type: 'wow', ...toEntity(row) })),
      game: 'WOW',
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
