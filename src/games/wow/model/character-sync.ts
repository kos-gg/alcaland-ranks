import { formatDistance } from 'date-fns';
import { ApiError } from '@/shared/api/ApiError.ts';

const MIN_SEARCH_LENGTH = 2;
const MINUTE_MS = 60_000;
const FRESH_MS = 15 * MINUTE_MS;

export const isSearchable = (text: string): boolean => text.trim().length >= MIN_SEARCH_LENGTH;

export const displayName = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

export const isFresh = (lastSyncedAt: string, now: number): boolean =>
  now - Date.parse(lastSyncedAt) < FRESH_MS;

export const formatUpdated = (lastSyncedAt: string, now: number): string =>
  now - Date.parse(lastSyncedAt) < MINUTE_MS
    ? 'Updated just now'
    : `Updated ${formatDistance(lastSyncedAt, now)} ago`;

export interface SyncFailure {
  message: string;
  canRetry: boolean;
}

const FAILURES: Record<string, SyncFailure> = {
  ENTITY_ALREADY_SYNCING: {
    message: 'Someone is already updating this character. Try again in a few seconds.',
    canRetry: true,
  },
  TOO_MANY_ENTITY_SYNCS: {
    message: 'Too many updates right now. Try again in a moment.',
    canRetry: true,
  },
  THIRD_PARTY_UNAVAILABLE: {
    message: "Couldn't update the character. Try again later.",
    canRetry: true,
  },
  TOO_MANY_REQUESTS: { message: 'Too many requests. Wait a minute.', canRetry: true },
};

const UNKNOWN_FAILURE: SyncFailure = {
  message: 'Something went wrong. Try again.',
  canRetry: true,
};

export const toSyncFailure = (
  error: Error,
  missing: Record<'NOT_FOUND' | 'ENTITY_WITHOUT_DATA', string>,
): SyncFailure => {
  const code = error instanceof ApiError ? error.code : undefined;
  if (code === 'NOT_FOUND' || code === 'ENTITY_WITHOUT_DATA') {
    return { message: missing[code], canRetry: false };
  }
  return (code && FAILURES[code]) || UNKNOWN_FAILURE;
};
