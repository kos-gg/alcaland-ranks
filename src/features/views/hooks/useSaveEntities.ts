import { useStore } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts';
import { savingEnded, savingStarted, selectSavingView } from '@/app/savingViewsSlice.ts';
import type { RootState } from '@/app/store';
import { userRequest } from '@/shared/api/httpClient.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { Game } from '@/features/views/api/view-types.ts';
import { formatLimitError } from '@/features/views/utils.ts';
import { fetchViewData, pollOperation, viewKeys } from '@/features/views/api/viewQueries.ts';

export type EntityStatus = 'syncing' | 'deleting';

export interface PendingEntity<E> {
  entity: E;
  status: EntityStatus;
}

export interface SaveEntitiesOptions<D, E> {
  game: Game;
  /** What the UI calls an entity, plural: "characters", "players". */
  noun: string;
  /** Turns a row of /data into the entity the ladder is edited with. */
  fromData: (row: D) => E;
  /** Identifies an entity across the ladder, the edit and /data. */
  key: (entity: E) => string;
  toRequest: (entity: E) => { type: string };
}

const SAVE_FAILED = 'Failed to save changes — please try again';
const NOTHING: never[] = [];

const isOpen = (viewId: string) => window.location.pathname.includes(`/${viewId}`);

/**
 * Saves a ladder's new entity list and tracks it until the backend has synced it: added
 * entities are pending as "syncing" and removed ones as "deleting" until the operation ends
 * and the refreshed /data has arrived. Entities the operation could not add or remove end
 * up in `failed`, whatever the operation's status: the backend completes it even when some
 * entities fail to sync, and an entity that never synced is simply absent from /data. When the
 * wait runs out no one is called failed: the backend may still be at it.
 * Both are kept in the store, so they are still there when the user leaves the ladder and returns.
 */
export function useSaveEntities<D, E>(
  viewId: string | undefined,
  viewName: string,
  data: D[],
  { game, noun, fromData, key, toRequest }: SaveEntitiesOptions<D, E>,
) {
  const queryClient = useQueryClient();
  const { showError } = useToast();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const safeViewId = viewId ?? '';
  const saving = useAppSelector(selectSavingView(safeViewId));
  const pending = (saving?.pending ?? NOTHING) as PendingEntity<E>[];
  const failed = (saving?.failed ?? NOTHING) as E[];

  const save = async (entities: E[]): Promise<string | null> => {
    const current = data.map(fromData);
    const savedKeys = new Set(entities.map(key));
    const currentKeys = new Set(current.map(key));
    const added = entities.filter((e) => !currentKeys.has(key(e)));
    const removed = current.filter((e) => !savedKeys.has(key(e)));
    if (added.length === 0 && removed.length === 0) return null;

    let operationId: string;
    try {
      ({ id: operationId } = await userRequest<{ id: string }>('PUT', `/views/${safeViewId}`, {
        name: viewName,
        entities: entities.map(toRequest),
        published: true,
        featured: false,
        game,
      }));
    } catch (err) {
      return formatLimitError(err, noun) ?? SAVE_FAILED;
    }

    dispatch(
      savingStarted({
        viewId: safeViewId,
        pending: [
          ...added.map((entity) => ({ entity, status: 'syncing' as const })),
          ...removed.map((entity) => ({ entity, status: 'deleting' as const })),
        ],
      }),
    );
    // Signing out drops it from the store: there is no one left to tell.
    const isStillSaving = () => !!selectSavingView(safeViewId)(store.getState());

    pollOperation(operationId)
      .then(async ({ timedOut }) => {
        queryClient.invalidateQueries({ queryKey: viewKeys.ownList() });
        const refetched = await fetchViewData<D>(safeViewId).catch(() => null);
        if (!isStillSaving()) return;
        let notSaved: E[] = [];
        if (refetched) {
          // Swap in the refreshed ladder before dropping the pending rows, so they never blink out.
          queryClient.setQueryData(viewKeys.data(safeViewId), refetched);
          const synced = (refetched.data ?? []).map(fromData);
          const syncedKeys = new Set(synced.map(key));
          notSaved = [
            ...entities.filter((e) => !syncedKeys.has(key(e))),
            ...synced.filter((e) => !savedKeys.has(key(e))),
          ];
        } else {
          queryClient.invalidateQueries({ queryKey: viewKeys.data(safeViewId) });
        }
        if (timedOut) {
          dispatch(savingEnded({ viewId: safeViewId, failed: [] }));
          if (!refetched || notSaved.length > 0) {
            showError(
              `Your changes to ${viewName} are taking longer than expected. Check it in a few minutes.`,
              { isSticky: true },
            );
          }
          return;
        }
        dispatch(savingEnded({ viewId: safeViewId, failed: notSaved }));
        if (notSaved.length > 0 && !isOpen(safeViewId)) {
          showError(`Some changes to ${viewName} couldn't be saved. Open it to see which.`, {
            isSticky: true,
          });
        }
      })
      .catch(() => {
        if (!isStillSaving()) return;
        dispatch(savingEnded({ viewId: safeViewId, failed: [] }));
        queryClient.invalidateQueries({ queryKey: viewKeys.data(safeViewId) });
        showError(`Failed to save changes to ${viewName} — please try again`, { isSticky: true });
      });
    return null;
  };

  const pendingKeys = new Set(pending.map(({ entity }) => key(entity)));

  return {
    pending,
    /** The rows of /data that are not being added or removed: the ladder lists the others apart. */
    settledRows: data.filter((row) => !pendingKeys.has(key(fromData(row)))),
    failed,
    isSaving: pending.length > 0,
    save,
    clearFailed: () => {
      dispatch(savingEnded({ viewId: safeViewId, failed: [] }));
    },
  };
}
