import { Plus, X } from 'lucide-react';
import { CheckStatus, VerificationBadge } from './verification-badge.tsx';

interface EntityRowActionsProps {
  status: 'draft' | CheckStatus;
  /** What the row names, for the badge: "Character", "Guild", "Player". */
  noun: string;
  /** Whether the row says enough to be looked up. */
  canVerify: boolean;
  onVerify: () => void;
  canRemove: boolean;
  onRemove: () => void;
}

/** The end of a row being added: the button that looks it up, then what was found; and remove. */
export function EntityRowActions({
  status,
  noun,
  canVerify,
  onVerify,
  canRemove,
  onRemove,
}: Readonly<EntityRowActionsProps>) {
  return (
    <>
      {status === 'draft' ? (
        <button
          type="button"
          className="btn-icon btn-icon-primary"
          onClick={onVerify}
          disabled={!canVerify}
          title="Add"
          data-add-row
        >
          <Plus size={16} />
        </button>
      ) : (
        <VerificationBadge status={status} noun={noun} />
      )}

      {canRemove && (
        <button
          type="button"
          className="btn-icon btn-icon-outline"
          onClick={onRemove}
          title="Remove"
        >
          <X size={16} />
        </button>
      )}
    </>
  );
}
