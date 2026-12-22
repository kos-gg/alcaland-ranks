import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { LadderNameField } from '@/features/views/components/shared/ladder-name-field.tsx';
import { CharacterRow } from '@/games/wow/classic/components/shared/character-row.tsx';
import { useCreateClassicViewForm } from '@/games/wow/classic/hooks/useCreateClassicViewForm.ts';
import { GuildLadderLink } from '@/games/wow/components/guild-ladder-link.tsx';
import { GuildNotice } from '@/games/wow/components/guild-notice.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';
import { ClassicModeToggle } from './classic-mode-toggle.tsx';
import './create-classic-view.css';
import { createModeOf } from '@/games/wow/model/create-mode.ts';

export function CreateClassicView({ onClose, onCreateView, start }: Readonly<CreateDialogProps>) {
  const {
    isGuild,
    name,
    setName,
    mode,
    selectMode,
    contents,
    selectContents,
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
  } = useCreateClassicViewForm(onClose, onCreateView, createModeOf(start));

  return (
    <FormDialog
      title="Create new Classic ladder"
      submitLabel={submitLabel}
      canSubmit={canSubmit}
      blockedHint={isGuild ? 'Add a guild' : 'Name the ladder and add at least one character'}
      action={<GuildLadderLink trackedViewId={trackedViewId} isAlreadyOwned={isAlreadyOwned} />}
      hasChanges={hasChanges}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <div className="classic-create-toggles">
        <ClassicModeToggle mode={mode} onSelect={selectMode} />
        <CreateModeToggle mode={contents} onSelect={selectContents} />
      </div>

      {!isGuild && (
        <LadderNameField value={name} onChange={setName} placeholder="e.g., One life crew" />
      )}

      <EntityRowsList>
        {rows.map((row, index) => (
          <CharacterRow
            key={row.id}
            character={row}
            mode={mode}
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
