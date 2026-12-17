import { SimpleView } from '@/features/views/api/view-types.ts';
import { classicSettings } from '@/games/wow/classic/api/classic-types.ts';
import { vanillaMode } from '@/games/wow/classic/constants/modes.ts';
import './mode-tag.css';

/** Which Classic a ladder of the list is of, beside its name, as Following is. */
export function ModeTag({ view }: Readonly<{ view: SimpleView }>) {
  const found = vanillaMode(classicSettings(view.extraArguments)?.mode);
  if (!found) return null;
  const { value, label, icon: Icon } = found;

  return (
    <span className="view-row-tag classic-mode-tag" data-mode={value}>
      <Icon className="classic-mode-tag-icon" aria-hidden={true} />
      {label}
    </span>
  );
}
