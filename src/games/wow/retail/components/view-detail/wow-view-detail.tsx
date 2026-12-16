import { useCallback, useEffect, useState } from 'react';
import { Star, Users } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useViewDetail } from '@/games/wow/retail/hooks/useViewDetail.ts';
import { useClassFilter } from '@/games/wow/retail/hooks/useClassFilter.ts';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { useGame } from '@/shared/game/game.ts';
import { CharacterLadder } from './character-ladder/character-ladder.tsx';
import { DungeonGrid } from './dungeon-grid/dungeon-grid.tsx';
import { ShownRun } from './dungeon-grid/dungeon-card.tsx';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { EditView } from './actions/edit-view.tsx';
import { SyncErrorDialog } from '@/features/views/components/shared/sync-error-dialog.tsx';
import { characterKey } from '@/games/wow/retail/utils.ts';
import '@/features/views/components/shared/empty-state.css';

/** How long a run picked from a character's best runs stays marked in its dungeon. */
const SHOWN_RUN_MS = 3000;

export function WowViewDetail() {
  const { viewId } = useParams();
  const navigate = useNavigate();
  const game = useGame();

  const [isEditOpen, setIsEditOpen] = useState(false);

  const {
    profiles,
    pendingStatuses,
    cachedProfiles,
    viewName,
    season,
    initialized,
    isSyncing,
    syncError,
    canEdit,
    isViewIdValid,
    saveCharacters,
    clearSyncError,
  } = useViewDetail(viewId);

  const sync = useSyncView(viewId);
  const { classes, pickedClasses, setPickedClasses } = useClassFilter(profiles);

  const [shownRun, setShownRun] = useState<ShownRun | null>(null);
  // Stable, so the memoised ladder and grid don't re-render for it. The class filter needs no
  // clearing: a character it hides has no row in the ladder to pick a run from.
  const showRun = useCallback(
    (character: WowProfile, shortName: string) =>
      setShownRun({ characterId: character.id, shortName, pending: true }),
    [],
  );
  const markRunShown = useCallback(
    () => setShownRun((run) => run && { ...run, pending: false }),
    [],
  );
  // Lit for a moment, then gone: the card and run fade out over the last second (their CSS).
  useEffect(() => {
    if (!shownRun || shownRun.pending) return;
    const timer = setTimeout(() => setShownRun(null), SHOWN_RUN_MS);
    return () => clearTimeout(timer);
  }, [shownRun]);

  useEffect(() => {
    if (viewId && !isViewIdValid) {
      navigate(`/${game}`);
    }
  }, [viewId, isViewIdValid, navigate, game]);

  if (!initialized) return null;

  return (
    <div className="page">
      <div className="page-inner page-inner--wide">
        <ViewDetailHeader
          viewId={viewId}
          title={viewName}
          meta={
            <>
              {season && (
                <span className="header-meta-item">
                  <Star className="header-meta-icon" aria-hidden={true} />
                  <span className="header-meta-season">{season.name}</span>
                </span>
              )}
              <span className="header-meta-item">
                <Users className="header-meta-icon" aria-hidden={true} />
                {profiles.length} {profiles.length === 1 ? 'character' : 'characters'}
              </span>
            </>
          }
          onEdit={canEdit ? () => setIsEditOpen(true) : null}
          editText="Edit characters"
          isEditBlocked={isSyncing || sync.isRunning}
          sync={sync}
          isSyncBlocked={isSyncing || isEditOpen}
        />

        {profiles.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-title">No characters in this ladder</h3>
            <p className="empty-text">Add characters to start tracking their Mythic+ progress</p>
            {canEdit && (
              <button className="empty-add-btn" onClick={() => setIsEditOpen(true)}>
                + Add
              </button>
            )}
          </div>
        ) : (
          <>
            <CharacterLadder
              characters={profiles}
              pendingStatuses={pendingStatuses}
              cachedCharacters={cachedProfiles}
              season={season}
              classes={classes}
              pickedClasses={pickedClasses}
              onPickClasses={setPickedClasses}
              onShowRun={showRun}
            />
            {season && (
              <DungeonGrid
                profiles={profiles}
                cachedProfiles={cachedProfiles}
                season={season}
                pickedClasses={pickedClasses}
                shownRun={shownRun}
                onRunShown={markRunShown}
              />
            )}
          </>
        )}
      </div>

      {isEditOpen && (
        <EditView
          characters={profiles}
          onClose={() => setIsEditOpen(false)}
          onSave={saveCharacters}
        />
      )}

      <SyncErrorDialog
        title="Some characters couldn't be synced"
        description="The following characters were not found or couldn't be processed. Please check that the name, realm, and region are correct."
        items={syncError.map((c) => ({
          key: characterKey(c),
          name: c.name,
          meta: `${c.region.toUpperCase()} · ${c.realm}`,
        }))}
        onClose={clearSyncError}
      />
    </div>
  );
}
