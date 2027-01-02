import { useEffect, useRef, useState } from 'react';
import { QueryKey, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hasErrorCode } from '@/shared/api/ApiError.ts';
import { SyncFailure, formatUpdated, isFresh } from '@/games/wow/model/character-sync.ts';

const CLOCK_TICK_MS = 15_000;

export interface SyncedCharacter<Profile> {
  data: Profile;
  lastSyncedAt: string;
}

interface CharacterSource<Character, Profile> {
  keys: { searches: () => QueryKey; data: (character: Character) => QueryKey };
  fetch: (character: Character, signal: AbortSignal) => Promise<SyncedCharacter<Profile>>;
  sync: (character: Character) => Promise<SyncedCharacter<Profile>>;
  toFailure: (error: Error) => SyncFailure;
}

export const useSyncedCharacter = <Character, Profile>(
  character: Character,
  { keys, fetch, sync, toFailure }: CharacterSource<Character, Profile>,
) => {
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
    queryKey: keys.data(character),
    queryFn: ({ signal }) => fetch(character, signal),
    networkMode: 'always',
    meta: { isBackground: true },
  });
  const queryClient = useQueryClient();
  const {
    mutate,
    isPending: isSyncing,
    error: syncError,
  } = useMutation({
    mutationFn: sync,
    networkMode: 'always',
    onSuccess: (answer, synchronized) => {
      queryClient.setQueryData(keys.data(synchronized), answer);
      queryClient.invalidateQueries({ queryKey: keys.searches() });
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
    failure: error && toFailure(error),
    canUpdate: !isUpToDate && !isSyncing,
    update,
    retry: loadError && !syncError ? () => void refetch() : update,
  };
};
