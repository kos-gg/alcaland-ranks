import { Loader2 } from 'lucide-react';
import { SyncFailure } from '@/games/wow/retail/model/character-search.ts';
import '@/features/views/components/shared/form-controls.css';
import './character-pending.css';

interface CharacterPendingProps {
  failure: SyncFailure | null;
  onRetry: () => void;
}

export const CharacterPending = ({ failure, onRetry }: Readonly<CharacterPendingProps>) =>
  failure ? (
    <div className="character-pending-failure">
      <p role="alert">{failure.message}</p>
      {failure.canRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  ) : (
    <div className="character-pending" role="status">
      <Loader2 className="character-pending-spinner" aria-hidden={true} />
      <span className="character-pending-hint">This can take a few seconds</span>
    </div>
  );
