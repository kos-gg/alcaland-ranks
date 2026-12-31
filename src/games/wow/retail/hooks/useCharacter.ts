import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hasErrorCode } from '@/shared/api/ApiError.ts';
import {
  characterKeys,
  fetchCharacter,
  syncCharacter,
} from '@/games/wow/retail/api/character-api.ts';
import { EntityRef } from '@/games/wow/retail/api/wow-entity-api.ts';
import {
  formatUpdated,
  isFresh,
  toSyncFailure,
} from '@/games/wow/retail/model/character-search.ts';

const CLOCK_TICK_MS = 15_000;

export const useCharacter = (character: EntityRef) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(id);
  }, []);

  const {
    data: synced,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: characterKeys.data(character),
    queryFn: ({ signal }) => fetchCharacter(character, signal),
    networkMode: 'always',
    meta: { isBackground: true },
  });
  const queryClient = useQueryClient();
  const {
    mutate,
    isPending: isSyncing,
    error: syncError,
  } = useMutation({
    mutationFn: syncCharacter,
    networkMode: 'always',
    onSuccess: (answer, synchronized) => {
      queryClient.setQueryData(characterKeys.data(synchronized), answer);
      queryClient.invalidateQueries({ queryKey: characterKeys.searches() });
    },
  });

  const lastSyncedAt = synced?.lastSyncedAt;
  const isMissing = !synced && hasErrorCode(queryError, 'NOT_FOUND');

  const isOpeningSettled = useRef(false);
  useEffect(() => {
    if (isOpeningSettled.current || (!lastSyncedAt && !isMissing)) return;
    isOpeningSettled.current = true;
    if (!lastSyncedAt || !isFresh(lastSyncedAt, Date.now())) mutate(character);
  }, [lastSyncedAt, isMissing, mutate, character]);

  const isUpToDate = lastSyncedAt !== undefined && isFresh(lastSyncedAt, now);
  const loadError = synced || isMissing ? null : queryError;
  const error = isUpToDate ? null : (syncError ?? loadError);

  const update = () => mutate(character);

  return {
    profile: synced?.data,
    updated: lastSyncedAt && formatUpdated(lastSyncedAt, now),
    isSyncing,
    failure: error && toSyncFailure(error),
    canUpdate: !isUpToDate && !isSyncing,
    update,
    retry: loadError && !syncError ? () => void refetch() : update,
  };
};
