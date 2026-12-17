import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { VANILLA_MODES } from '@/games/wow/classic/constants/modes.ts';
import '@/games/wow/components/create-mode-toggle.css';

interface ClassicModeToggleProps {
  mode: ClassicMode;
  onSelect: (mode: ClassicMode) => void;
  /** What the group is called by a screen reader. */
  label?: string;
}

/** Which WoW Classic: the one a new ladder follows, or the landing's example shows. */
export function ClassicModeToggle({
  mode,
  onSelect,
  label = 'Game mode',
}: Readonly<ClassicModeToggleProps>) {
  return (
    <div className="create-mode-toggle" role="group" aria-label={label}>
      {VANILLA_MODES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={`create-mode-btn${mode === value ? ' create-mode-btn--active' : ''}`}
          aria-pressed={mode === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
