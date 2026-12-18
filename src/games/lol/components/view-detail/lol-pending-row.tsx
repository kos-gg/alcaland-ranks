import { EntityStatus } from '@/features/views/hooks/useSaveEntities.ts';
import { PendingStatus } from '@/features/views/components/shared/pending-status.tsx';
import { RiotId } from '@/games/lol/model/riot-id.ts';

interface LolPendingRowProps {
  riotId: RiotId;
  status: EntityStatus;
}

export function LolPendingRow({ riotId, status }: Readonly<LolPendingRowProps>) {
  return (
    <tr className="lol-row lol-row--pending">
      <td className="lol-cell-standing num">—</td>
      <td className="lol-cell-player">
        <div className="lol-player">
          <span className="lol-player-icon lol-player-icon--empty" aria-hidden={true} />
          <span className="lol-player-id">
            <span className="lol-player-names">
              <span className="lol-player-name">{riotId.name}</span>
              <span className="lol-player-tag">#{riotId.tag}</span>
            </span>
          </span>
        </div>
      </td>
      <td colSpan={8} className="lol-cell-pending">
        <PendingStatus status={status} />
      </td>
    </tr>
  );
}
