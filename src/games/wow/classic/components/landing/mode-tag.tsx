import { Infinity as InfinityIcon, Skull } from 'lucide-react';
import { SimpleView } from '@/features/views/api/view-types.ts';
import { VANILLA_MODES } from '@/games/wow/classic/constants/modes.ts';
import './mode-tag.css';

/** Which Classic a ladder of the list is of, beside its name, as Following is. */
export function ModeTag({ view }: Readonly<{ view: SimpleView }>) {
  const settings = view.extraArguments?.type === 'wow_classic' ? view.extraArguments : null;
  const label = VANILLA_MODES.find((m) => m.value === settings?.mode)?.label;
  if (!settings || !label) return null;
  const Icon = settings.mode === 'ERA_HARDCORE' ? Skull : InfinityIcon;

  return (
    <span className="view-row-tag classic-mode-tag" data-mode={settings.mode}>
      <Icon className="classic-mode-tag-icon" aria-hidden={true} />
      {label}
    </span>
  );
}
