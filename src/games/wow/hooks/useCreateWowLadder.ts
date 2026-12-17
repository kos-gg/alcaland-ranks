import { FormEvent, useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { EntityRows } from '@/features/views/hooks/useEntityRows.ts';
import { formatDuplicateMessage, formatNotFoundMessage } from '@/features/views/utils.ts';
import { useSubmitLadder } from './useSubmitLadder.ts';

/** A Warcraft game's rows of characters, or of the one guild, with the ladder that guild has. */
export type CharacterRows<F extends { name: string }> = EntityRows<F> & {
  trackedViewId: string | null;
  recheckGuild: () => Promise<unknown>;
};

interface CreateWowLadderOptions<F extends { name: string }> {
  onClose: () => void;
  onCreateView: (view: View) => void;
  isGuild: boolean;
  characterRows: CharacterRows<F>;
  /** How a row is named in the error messages. */
  formatRow: (row: F) => string;
  notFoundHint: string;
  /** What the backend makes the ladder from, out of the rows that were found. */
  toLadder: (rows: F[]) => Omit<NewLadder, 'name'>;
}

/** The form of a new Warcraft ladder: one the user names, or one named after its guild. */
export function useCreateWowLadder<F extends { name: string }>({
  onClose,
  onCreateView,
  isGuild,
  characterRows,
  formatRow,
  notFoundHint,
  toLadder,
}: CreateWowLadderOptions<F>) {
  const [name, setName] = useState('');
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
  } = characterRows;
  const { submit, submitError, clearSubmitError, isSubmitting, isAlreadyOwned, submitLabel } =
    useSubmitLadder({
      onClose,
      onCreateView,
      trackedViewId,
      recheckGuild,
    });

  /** Starts the rows again, for another kind of ladder or another game mode. */
  const restart = () => {
    reset();
    clearSubmitError();
  };

  // A guild ladder takes its guild's name.
  const ladderName = isGuild ? (addedRows[0]?.name.trim() ?? '') : name;

  const errorMessage =
    formatDuplicateMessage(duplicate && formatRow(duplicate)) ??
    formatNotFoundMessage(notFoundRows.map(formatRow), notFoundHint) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !isAlreadyOwned;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    await submit({ name: ladderName, ...toLadder(addedRows) });
  };

  return {
    isGuild,
    name,
    setName,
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
    restart,
  };
}

export type CreateWowLadderForm<F extends { name: string }> = ReturnType<
  typeof useCreateWowLadder<F>
>;
