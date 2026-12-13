import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { View } from '@/features/views/model/view.ts';
import { CharacterRow } from '@/games/wow/retail/components/shared/character-row.tsx';
import { useCreateViewForm } from '@/games/wow/retail/hooks/useCreateViewForm.ts';
import { GuildLadderLink } from '@/games/wow/components/guild-ladder-link.tsx';
import { GuildNotice } from '@/games/wow/components/guild-notice.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';

interface CreateViewDialogProps {
  onClose: () => void;
  onCreateView: (newView: View) => void;
}

export function CreateWowView({ onClose, onCreateView }: Readonly<CreateViewDialogProps>) {
  const {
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
  } = useCreateViewForm(onClose, onCreateView);

  return (
    <FormDialog
      title="Create new m+ ladder"
      submitLabel={submitLabel}
      canSubmit={canSubmit}
      blockedHint={
        mode === 'guild' ? 'Add a guild' : 'Name the ladder and add at least one character'
      }
      action={<GuildLadderLink trackedViewId={trackedViewId} isAlreadyOwned={isAlreadyOwned} />}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CreateModeToggle mode={mode} onSelect={selectMode} />

      {mode === 'characters' && (
        <div className="form-field">
          <label className="form-label">Ladder name</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Main Push Team"
          />
        </div>
      )}

      <EntityRowsList>
        {rows.map((row, index) => (
          <CharacterRow
            key={row.id}
            character={row}
            status={row.status}
            canRemove={index < rows.length - 1}
            isGuild={mode === 'guild'}
            onChange={(changes) => updateRow(row.id, changes)}
            onVerify={() => verifyRow(row.id)}
            onRemove={() => removeRow(row.id)}
          />
        ))}
      </EntityRowsList>

      {mode === 'guild' && (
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
