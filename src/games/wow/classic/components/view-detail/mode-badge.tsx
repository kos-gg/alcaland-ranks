import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { vanillaMode } from '@/games/wow/classic/constants/modes.ts';
import './mode-badge.css';

/** Which Classic a ladder is of, beside its name. */
export function ModeBadge({ mode }: Readonly<{ mode: ClassicMode }>) {
  const found = vanillaMode(mode);
  if (!found) return null;
  const { label, icon: Icon } = found;
  return (
    <span className="classic-mode-badge">
      <Icon className="classic-mode-badge-icon" aria-hidden={true} />
      {label}
    </span>
  );
}
