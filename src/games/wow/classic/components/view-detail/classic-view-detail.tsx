import { useEffect, useState } from 'react';
import { Trophy, Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useSaveEntities } from '@/features/views/hooks/useSaveEntities.ts';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { SyncErrorDialog } from '@/features/views/components/shared/sync-error-dialog.tsx';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { MAX_LEVEL } from '@/games/wow/model/experience.ts';
import { toRealmLabel } from '@/games/wow/classic/constants/realms.ts';
import { useClassicModeTheme } from '@/games/wow/classic/hooks/useClassicModeTheme.ts';
import {
  characterKey,
  formatCharacterName,
  fromData,
} from '@/games/wow/classic/model/character.ts';
import { ClassicLadder } from './classic-ladder.tsx';
import { EditClassicView } from './actions/edit-classic-view.tsx';
import { ModeBadge } from './mode-badge.tsx';
import { Tombstone } from './tombstone.tsx';
import '@/features/views/components/shared/empty-state.css';
import './classic-view-detail.css';

export function ClassicViewDetail() {
  const { viewId } = useParams();
  const navigate = useNavigate();
  const game = useGame();
  const {
    isValid,
    isLoading,
    viewName,
    rows: characters,
    cachedRows: cachedCharacters,
    extraArguments,
  } = useLadderData<ClassicCharacter>(viewId);
  const sync = useSyncView(viewId);
  const { view, isOwner } = useView(viewId);
  const settings = view?.extraArguments?.type === 'wow_classic' ? view.extraArguments : null;
  // What the ladder can be edited with: the mode its characters are looked up in. None for a
  // guild ladder, whose members are managed by the backend, following the roster.
  const editMode = isOwner && settings && !settings.isGuild ? settings.mode : null;
  // Everyone who can see the ladder gets its mode with the data; its owners also from the view.
  const dataSettings = extraArguments?.type === 'wow_classic' ? extraArguments : null;
  const mode = dataSettings?.mode ?? settings?.mode;
  useClassicModeTheme(mode);
  const { isSaving, pending, failed, save, clearFailed } = useSaveEntities(
    viewId,
    viewName,
    characters,
    {
      game: 'WOW_CLASSIC',
      noun: 'characters',
      fromData,
      key: characterKey,
      toRequest: (character) => toEntityRequest(character, editMode!),
    },
  );
  const pendingKeys = new Set(pending.map((p) => characterKey(p.entity)));
  const ladderCharacters = characters.filter((c) => !pendingKeys.has(characterKey(fromData(c))));
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    if (!isValid) navigate(`/${game}`);
  }, [isValid, navigate, game]);

  if (isLoading) return null;

  const atMaxLevel = characters.filter((c) => c.level === MAX_LEVEL).length;
  const dead = characters.filter((c) => c.isDead).length;

  return (
    <div className="page">
      <div className="page-inner page-inner--wide">
        <ViewDetailHeader
          viewId={viewId}
          title={viewName}
          titleBadge={mode && <ModeBadge mode={mode} />}
          meta={
            <>
              <span className="header-meta-item">
                <Users className="header-meta-icon" aria-hidden={true} />
                {characters.length} {characters.length === 1 ? 'character' : 'characters'}
              </span>
              {atMaxLevel > 0 && (
                <span className="header-meta-item">
                  <Trophy className="header-meta-icon" aria-hidden={true} />
                  {atMaxLevel} at level {MAX_LEVEL}
                </span>
              )}
              {dead > 0 && (
                <span className="header-meta-item classic-dead-count">
                  <Tombstone />
                  {dead} dead
                </span>
              )}
            </>
          }
          sync={sync}
          isSyncBlocked={isSaving || isEditOpen}
          onEdit={editMode ? () => setIsEditOpen(true) : null}
          isEditBlocked={isSaving}
        />

        {characters.length === 0 && pending.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-title">No characters in this ladder</h3>
            {editMode && (
              <button className="empty-add-btn" onClick={() => setIsEditOpen(true)}>
                + Add
              </button>
            )}
          </div>
        ) : (
          <ClassicLadder
            characters={ladderCharacters}
            cachedCharacters={cachedCharacters}
            pending={pending}
          />
        )}

        {isEditOpen && editMode && (
          <EditClassicView
            characters={characters.map(fromData)}
            mode={editMode}
            onClose={() => setIsEditOpen(false)}
            onSave={save}
          />
        )}

        <SyncErrorDialog
          title="Some characters couldn't be synced"
          description="The following characters were not found or couldn't be processed. Please check that the name, realm and region are correct."
          items={failed.map((character) => ({
            key: characterKey(character),
            name: formatCharacterName(character),
            meta: toRealmLabel(character.realm, character.region),
          }))}
          onClose={clearFailed}
        />
      </div>
    </div>
  );
}
