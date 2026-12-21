import { ApiError } from '@/shared/api/ApiError.ts';

export const isMissingLadder = (err: unknown): boolean =>
  err instanceof ApiError && err.statusCode === 404;

export const ladderNotFoundState = { ladderNotFound: true };

export const isLadderNotFound = (state: unknown): boolean =>
  (state as Partial<typeof ladderNotFoundState> | null)?.ladderNotFound === true;
