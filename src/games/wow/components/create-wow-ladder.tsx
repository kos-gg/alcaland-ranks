import { Fragment, ReactNode, useId } from 'react';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { EntityRow } from '@/features/views/hooks/useEntityRows.ts';
import { CreateWowLadderForm } from '@/games/wow/hooks/useCreateWowLadder.ts';
import { GuildLadderLink } from './guild-ladder-link.tsx';
import { GuildNotice } from './guild-notice.tsx';

/** What every row of the form is told, whatever the game's row shows. */
export interface CharacterRowSlot<F> {
  canRemove: boolean;
  isGuild: boolean;
  onChange: (changes: Partial<F>) => void;
  onVerify: () => void;
  onRemove: () => void;
}

interface CreateWowLadderProps<F extends { name: string }> {
  title: string;
  namePlaceholder: string;
  /** Above the rows: characters or a guild, and any switch of the game's own. */
  toggles: ReactNode;
  form: CreateWowLadderForm<F>;
  renderRow: (row: EntityRow<F>, slot: CharacterRowSlot<F>) => ReactNode;
  onClose: () => void;
}

/** The dialog that creates a Warcraft ladder, of characters or of a guild. */
export function CreateWowLadder<F extends { name: string }>({
  title,
  namePlaceholder,
  toggles,
  form,
  renderRow,
  onClose,
}: Readonly<CreateWowLadderProps<F>>) {
  const nameId = useId();
  const {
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
  } = form;

  return (
    <FormDialog
      title={title}
      submitLabel={submitLabel}
      canSubmit={canSubmit}
      blockedHint={isGuild ? 'Add a guild' : 'Name the ladder and add at least one character'}
      action={<GuildLadderLink trackedViewId={trackedViewId} isAlreadyOwned={isAlreadyOwned} />}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      {toggles}

      {!isGuild && (
        <div className="form-field">
          <label className="form-label" htmlFor={nameId}>
            Ladder name
          </label>
          <input
            id={nameId}
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={namePlaceholder}
          />
        </div>
      )}

      <EntityRowsList>
        {rows.map((row, index) => (
          <Fragment key={row.id}>
            {renderRow(row, {
              canRemove: index < rows.length - 1,
              isGuild,
              onChange: (changes) => updateRow(row.id, changes),
              onVerify: () => verifyRow(row.id),
              onRemove: () => removeRow(row.id),
            })}
          </Fragment>
        ))}
      </EntityRowsList>

      {isGuild && (
        <GuildNotice
          guildName={rows[0].name}
          trackedViewId={trackedViewId}
          isAlreadyOwned={isAlreadyOwned}
        />
      )}

      {errorMessage && <p className="form-error">{errorMessage}</p>}
    </FormDialog>
  );
}
