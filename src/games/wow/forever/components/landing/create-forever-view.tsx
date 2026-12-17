import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { useCreateForeverViewForm } from '@/games/wow/forever/hooks/useCreateForeverViewForm.ts';
import { CharacterRow } from '@/games/wow/forever/components/shared/character-row.tsx';
import { CreateWowLadder } from '@/games/wow/components/create-wow-ladder.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';

export function CreateForeverView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const form = useCreateForeverViewForm(onClose, onCreateView);

  return (
    <CreateWowLadder
      title="Create new Forever ladder"
      namePlaceholder="e.g., Fresh start crew"
      toggles={<CreateModeToggle mode={form.mode} onSelect={form.selectMode} />}
      form={form}
      renderRow={(row, slot) => <CharacterRow character={row} status={row.status} {...slot} />}
      onClose={onClose}
    />
  );
}
