import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { CharacterRow } from '@/games/wow/retail/components/shared/character-row.tsx';
import { useCreateViewForm } from '@/games/wow/retail/hooks/useCreateViewForm.ts';
import { CreateWowLadder } from '@/games/wow/components/create-wow-ladder.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';

export function CreateWowView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const form = useCreateViewForm(onClose, onCreateView);

  return (
    <CreateWowLadder
      title="Create new m+ ladder"
      namePlaceholder="e.g., Main Push Team"
      toggles={<CreateModeToggle mode={form.mode} onSelect={form.selectMode} />}
      form={form}
      renderRow={(row, slot) => <CharacterRow character={row} status={row.status} {...slot} />}
      onClose={onClose}
    />
  );
}
