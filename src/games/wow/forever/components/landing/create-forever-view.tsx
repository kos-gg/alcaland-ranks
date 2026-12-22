import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { LadderNameField } from '@/features/views/components/shared/ladder-name-field.tsx';
import { CharacterRow } from '@/games/wow/forever/components/shared/character-row.tsx';
import { useCreateForeverViewForm } from '@/games/wow/forever/hooks/useCreateForeverViewForm.ts';
import { GuildLadderLink } from '@/games/wow/components/guild-ladder-link.tsx';
import { GuildNotice } from '@/games/wow/components/guild-notice.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';
import { createModeOf } from '@/games/wow/model/create-mode.ts';

export function CreateForeverView({ onClose, onCreateView, start }: Readonly<CreateDialogProps>) {
  const {
    isGuild,
    name,
    setName,
    mode,
    selectMode,
    rows,
    canSubmit,
    hasChanges,
    errorMessage,
    trackedViewId,
    isAlreadyOwned,
    submitLabel,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  } = useCreateForeverViewForm(onClose, onCreateView, createModeOf(start));

  return (
    <FormDialog
      title="Create new Forever ladder"
      submitLabel={submitLabel}
      canSubmit={canSubmit}
      blockedHint={isGuild ? 'Add a guild' : 'Name the ladder and add at least one character'}
      action={<GuildLadderLink trackedViewId={trackedViewId} isAlreadyOwned={isAlreadyOwned} />}
      hasChanges={hasChanges}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CreateModeToggle mode={mode} onSelect={selectMode} />

      {!isGuild && (
        <LadderNameField value={name} onChange={setName} placeholder="e.g., Fresh start crew" />
      )}

      <EntityRowsList>
        {rows.map((row, index) => (
          <CharacterRow
            key={row.id}
            character={row}
            status={row.status}
            canRemove={index < rows.length - 1}
            isGuild={isGuild}
            onChange={(changes) => updateRow(row.id, changes)}
            onVerify={() => verifyRow(row.id)}
            onRemove={() => removeRow(row.id)}
          />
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
