import { useEffect, useState } from 'react';
import { Gem, Trophy, Users } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { LolPlayer, Queue, QUEUE_KEYS } from '@/games/lol/api/lol-types.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useSaveEntities } from '@/features/views/hooks/useSaveEntities.ts';
import { SyncErrorDialog } from '@/features/views/components/shared/sync-error-dialog.tsx';
import { RiotId, riotIdKey } from '@/games/lol/model/riot-id.ts';
import { formatTier, highestLeague, isDiamondOrAbove } from '@/games/lol/model/ranked.ts';
import { LolLadder } from './lol-ladder.tsx';
import { EditLolView } from './actions/edit-lol-view.tsx';
import { QueueBadge } from './queue-badge.tsx';
import '@/features/views/components/shared/empty-state.css';
import '@/games/lol/components/shared/tier-colors.css';
import './lol-view-detail.css';

const toRiotId = (p: LolPlayer): RiotId => ({
  name: p.summonerName,
  tag: p.summonerTag,
  alias: p.alias,
});

export function LolViewDetail() {
  const { viewId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queue: Queue = searchParams.get('queue') === 'flex' ? 'flex' : 'solo';

  const {
    isValid,
    isLoading,
    viewName,
    rows: players,
    cachedRows: cachedPlayers,
  } = useLadderData<LolPlayer>(viewId);
  const sync = useSyncView(viewId);
  const { isOwner } = useView(viewId);
  const riotIds = players.map(toRiotId);
  const { isSaving, pending, failed, save, clearFailed } = useSaveEntities(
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
  const pendingKeys = new Set(pending.map((p) => riotIdKey(p.entity)));
  const ladderPlayers = players.filter((_, i) => !pendingKeys.has(riotIdKey(riotIds[i])));
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    if (!isValid) navigate('/lol');
  }, [isValid, navigate]);

  if (isLoading) return null;

  const leagues = players.flatMap((p) => p.leagues[QUEUE_KEYS[queue]] ?? []);
  const highest = highestLeague(leagues);
  const diamondOrAbove = leagues.filter(isDiamondOrAbove).length;

  return (
    <div className="page">
      <div className="page-inner page-inner--wide">
        <ViewDetailHeader
          viewId={viewId}
          title={viewName}
          titleBadge={<QueueBadge queue={queue} />}
          meta={
            <>
              <span className="header-meta-item">
                <Users className="header-meta-icon" aria-hidden={true} />
                {players.length} {players.length === 1 ? 'player' : 'players'}
              </span>
              {highest && (
                <span className="header-meta-item">
                  <Trophy className="header-meta-icon" aria-hidden={true} />
                  Highest{' '}
                  <strong className="lol-meta-tier" data-tier={highest.tier.toLowerCase()}>
                    {formatTier(highest)}
                  </strong>
                </span>
              )}
              {diamondOrAbove > 0 && (
                <span className="header-meta-item">
                  <Gem className="header-meta-icon" aria-hidden={true} />
                  {diamondOrAbove} in Diamond or above
                </span>
              )}
            </>
          }
          sync={sync}
          isSyncBlocked={isSaving || isEditOpen}
          onEdit={isOwner ? () => setIsEditOpen(true) : null}
          isEditBlocked={isSaving}
        />

        {players.length === 0 && pending.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-title">No players in this ladder</h3>
            {isOwner && (
              <button className="empty-add-btn" onClick={() => setIsEditOpen(true)}>
                + Add
              </button>
            )}
          </div>
        ) : (
          <LolLadder
            players={ladderPlayers}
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
