import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { useCreateClassicViewForm } from '@/games/wow/classic/hooks/useCreateClassicViewForm.ts';
import { CharacterRow } from '@/games/wow/classic/components/shared/character-row.tsx';
import { CreateWowLadder } from '@/games/wow/components/create-wow-ladder.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';
import { ClassicModeToggle } from './classic-mode-toggle.tsx';
import './create-classic-view.css';

export function CreateClassicView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const form = useCreateClassicViewForm(onClose, onCreateView);

  return (
    <CreateWowLadder
      title="Create new Classic ladder"
      namePlaceholder="e.g., One life crew"
      toggles={
        <div className="classic-create-toggles">
          <ClassicModeToggle mode={form.mode} onSelect={form.selectMode} />
          <CreateModeToggle mode={form.contents} onSelect={form.selectContents} />
        </div>
      }
      form={form}
      renderRow={(row, slot) => (
        <CharacterRow character={row} mode={form.mode} status={row.status} {...slot} />
      )}
      onClose={onClose}
    />
  );
}
