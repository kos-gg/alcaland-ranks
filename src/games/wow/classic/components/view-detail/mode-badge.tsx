import { Infinity as InfinityIcon, Skull } from 'lucide-react';
import { ClassicMode } from '@/features/views/api/view-types.ts';
import { VANILLA_MODES } from '@/games/wow/classic/constants/modes.ts';
import './mode-badge.css';

/** Which Classic a ladder is of: Hardcore's one life, or Era's that goes on. */
export function ModeBadge({ mode }: Readonly<{ mode: ClassicMode }>) {
  const label = VANILLA_MODES.find((m) => m.value === mode)?.label;
  if (!label) return null;
  const Icon = mode === 'ERA_HARDCORE' ? Skull : InfinityIcon;
  return (
    <span className="mode-badge">
      <Icon className="mode-badge-icon" aria-hidden={true} />
      {label}
    </span>
  );
}
