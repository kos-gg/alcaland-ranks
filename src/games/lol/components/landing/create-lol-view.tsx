import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { LadderNameField } from '@/features/views/components/shared/ladder-name-field.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { useCreateLolViewForm } from '@/games/lol/hooks/useCreateLolViewForm.ts';
import { RiotIdRow } from '@/games/lol/components/shared/riot-id-row.tsx';

export function CreateLolView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const {
    name,
    setName,
    rows,
    canSubmit,
    hasChanges,
    errorMessage,
    isSubmitting,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  } = useCreateLolViewForm(onClose, onCreateView);

  return (
    <FormDialog
      title="Create new ranked ladder"
      submitLabel={isSubmitting ? 'Creating...' : 'Create'}
      canSubmit={canSubmit}
      blockedHint={'Name the ladder and add at least one player'}
      hasChanges={hasChanges}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <LadderNameField value={name} onChange={setName} placeholder="e.g., Friday Flex Squad" />

      <EntityRowsList>
        {rows.map((row, index) => (
          <RiotIdRow
            key={row.id}
            riotId={row.riotId}
            status={row.status}
            canRemove={index < rows.length - 1}
            onChange={(riotId) => updateRow(row.id, riotId)}
            onVerify={() => verifyRow(row.id)}
            onRemove={() => removeRow(row.id)}
          />
        ))}
      </EntityRowsList>

      {errorMessage && <p className="form-error">{errorMessage}</p>}
    </FormDialog>
  );
}
