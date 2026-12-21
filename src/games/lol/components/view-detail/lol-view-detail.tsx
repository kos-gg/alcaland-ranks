import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { LolPlayer, Queue } from '@/games/lol/api/lol-types.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useSaveEntities } from '@/features/views/hooks/useSaveEntities.ts';
import { SyncErrorDialog } from '@/features/views/components/shared/sync-error-dialog.tsx';
import { RiotId, riotIdKey } from '@/games/lol/model/riot-id.ts';
import { QueueBadge } from '@/games/lol/components/shared/queue-badge.tsx';
import { LolLadder } from './lol-ladder.tsx';
import { EditLolView } from './actions/edit-lol-view.tsx';
import { LadderMeta } from './ladder-meta.tsx';
import { LadderEmptyState } from '@/features/views/components/shared/ladder-empty-state.tsx';
import { useLadderUnavailable } from '@/features/views/hooks/useLadderUnavailable.ts';

const toRiotId = (p: LolPlayer): RiotId => ({
  name: p.summonerName,
  tag: p.summonerTag,
  alias: p.alias,
});

export function LolViewDetail() {
  const { viewId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queue: Queue = searchParams.get('queue') === 'flex' ? 'flex' : 'solo';

  const {
    isValid,
    isLoading,
    error,
    viewName,
    isInOtherGame,
    rows: players,
    cachedRows: cachedPlayers,
  } = useLadderData<LolPlayer>(viewId);
  const sync = useSyncView(viewId);
  const { isOwner } = useView(viewId);
  const riotIds = players.map(toRiotId);
  const { isSaving, pending, settledRows, failed, save, clearFailed } = useSaveEntities(
    viewId,
    viewName,
    players,
    {
      game: 'LOL',
      noun: 'players',
      fromData: toRiotId,
      key: riotIdKey,
      toRequest: (riotId) => ({ type: 'lol', ...riotId }),
    },
  );
  const [isEditOpen, setIsEditOpen] = useState(false);

  useLadderUnavailable(isValid, error);

  if (isLoading || isInOtherGame) return null;

  return (
    <div className="page">
      <div className="page-inner page-inner--wide">
        <ViewDetailHeader
          viewId={viewId}
          title={viewName}
          titleBadge={<QueueBadge queue={queue} />}
          meta={<LadderMeta players={players} queue={queue} />}
          sync={sync}
          isSyncBlocked={isSaving || isEditOpen}
          onEdit={isOwner ? () => setIsEditOpen(true) : null}
          isEditBlocked={isSaving}
        />

        {players.length === 0 && pending.length === 0 ? (
          <LadderEmptyState noun="players" onAdd={isOwner ? () => setIsEditOpen(true) : null} />
        ) : (
          <LolLadder
            players={settledRows}
            cachedPlayers={cachedPlayers}
            pending={pending}
            queue={queue}
            onQueueChange={(next) => setSearchParams({ queue: next }, { replace: true })}
          />
        )}
      </div>

      {isEditOpen && (
        <EditLolView players={riotIds} onClose={() => setIsEditOpen(false)} onSave={save} />
      )}

      <SyncErrorDialog
        title="Some players couldn't be synced"
        description="The following players were not found or couldn't be processed. Please check that the Riot ID is correct."
        items={failed.map((riotId) => ({
          key: riotIdKey(riotId),
          name: `${riotId.name}#${riotId.tag}`,
        }))}
        onClose={clearFailed}
      />
    </div>
  );
}
