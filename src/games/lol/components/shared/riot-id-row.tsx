import { CheckStatus } from '@/features/views/components/shared/verification-badge.tsx';
import { EntityRowActions } from '@/features/views/components/shared/entity-row-actions.tsx';
import { parseRiotId } from '@/games/lol/model/riot-id.ts';
import './riot-id-row.css';

interface RiotIdRowProps {
  riotId: string;
  status: 'draft' | CheckStatus;
  canRemove: boolean;
  onChange: (riotId: string) => void;
  onVerify: () => void;
  onRemove: () => void;
}

export function RiotIdRow({
  riotId,
  status,
  canRemove,
  onChange,
  onVerify,
  onRemove,
}: Readonly<RiotIdRowProps>) {
  return (
    <div className="lol-player-row">
      <input
        className="form-input"
        placeholder="Riot ID, e.g. Faker#KR1"
        aria-label="Riot ID"
        value={riotId}
        onChange={(e) => onChange(e.target.value)}
      />

      <EntityRowActions
        status={status}
        noun="Player"
        canVerify={parseRiotId(riotId) !== null}
        onVerify={onVerify}
        canRemove={canRemove}
        onRemove={onRemove}
      />
    </div>
  );
}
