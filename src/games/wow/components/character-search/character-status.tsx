import { SyncFailure } from '@/games/wow/model/character-sync.ts';
import '@/features/views/components/shared/form-controls.css';
import './character-status.css';

interface CharacterStatusProps {
  updated: string | undefined;
  isSyncing: boolean;
  failure: SyncFailure | null;
  canUpdate: boolean;
  onUpdate: () => void;
}

export const CharacterStatus = ({
  updated,
  isSyncing,
  failure,
  canUpdate,
  onUpdate,
}: Readonly<CharacterStatusProps>) => (
  <div className="character-status">
    <p role="status">
      {isSyncing ? `${updated} · Updating…` : updated}
      {failure && <span className="character-status-failure">{failure.message}</span>}
    </p>
    <button type="button" className="btn btn-primary" disabled={!canUpdate} onClick={onUpdate}>
      Update
    </button>
  </div>
);
