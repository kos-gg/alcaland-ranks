import { FormEvent, useState } from 'react';
import { useSubmitLadder } from '@/games/wow/hooks/useSubmitLadder.ts';
import { View } from '@/features/views/model/view.ts';
import { ClassicMode, WowClassicExtraArguments } from '@/features/views/api/view-types.ts';
import { formatDuplicateMessage, formatNotFoundMessage } from '@/features/views/utils.ts';
import {
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/classic/model/character.ts';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { CreateMode } from '@/games/wow/components/create-mode-toggle.tsx';
import { useCharacterRows } from '@/games/wow/classic/hooks/useCharacterRows.ts';

export function useCreateClassicViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
  const [contents, setContents] = useState<CreateMode>('characters');

  const isGuild = contents === 'guild';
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
  } = useCharacterRows(mode, isGuild);
  const { submit, submitError, clearSubmitError, isSubmitting, isAlreadyOwned, submitLabel } =
    useSubmitLadder({
      onClose,
      onCreateView,
      trackedViewId,
      recheckGuild,
    });

  // Each mode has its own realms, so the characters of one can't stay in the other.
  const selectMode = (next: ClassicMode) => {
    if (next === mode) return;
    setMode(next);
    reset();
    clearSubmitError();
  };

  const selectContents = (next: CreateMode) => {
    if (next === contents) return;
    setContents(next);
    reset();
    clearSubmitError();
  };

  const addedCharacters = addedRows.map(toCharacterRef);
  // A guild ladder takes its guild's name.
  const ladderName = isGuild ? (addedCharacters[0]?.name.trim() ?? '') : name;

  const errorMessage =
    formatDuplicateMessage(duplicate && formatCharacterName(duplicate)) ??
    formatNotFoundMessage(notFoundRows.map(formatCharacterName), NOT_FOUND_HINT) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !isAlreadyOwned;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const extraArguments: WowClassicExtraArguments = { type: 'wow_classic', mode, isGuild };

    await submit({
      name: ladderName,
      entities: addedCharacters.map((character) => toEntityRequest(character, mode)),
      game: 'WOW_CLASSIC',
      extraArguments,
    });
  };

  return {
    name,
    setName,
    mode,
    selectMode,
    contents,
    selectContents,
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
