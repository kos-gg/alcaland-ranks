import { describe, it, expect } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { isLadderNotFound, isMissingLadder, ladderNotFoundState } from './not-found.ts';

describe('isMissingLadder', () => {
  it('is a 404', () => {
    expect(isMissingLadder(new ApiError(404, 'x', 'NOT_FOUND'))).toBe(true);
  });

  it('is not an error that may go away', () => {
    expect(isMissingLadder(new ApiError(500, 'x'))).toBe(false);
    expect(isMissingLadder(new TypeError('Failed to fetch'))).toBe(false);
    expect(isMissingLadder(null)).toBe(false);
  });
});

describe('isLadderNotFound', () => {
  it('is the state left by a ladder that does not exist', () => {
    expect(isLadderNotFound(ladderNotFoundState)).toBe(true);
  });

  it('is no other state', () => {
    expect(isLadderNotFound(null)).toBe(false);
    expect(isLadderNotFound({ from: '/wow' })).toBe(false);
  });
});
