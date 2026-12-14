import { describe, it, expect } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { formatFollowError, formatLimitError } from './utils.ts';

describe('formatLimitError', () => {
  it('explains the ladder limit', () => {
    expect(formatLimitError(new ApiError(400, 'x', 'TOO_MANY_VIEWS'), 'players')).toBe(
      "You've reached the maximum number of ladders.",
    );
  });

  it('names the entities in the per-ladder limit', () => {
    expect(formatLimitError(new ApiError(400, 'x', 'TOO_MANY_ENTITIES'), 'players')).toBe(
      'This ladder has more players than allowed.',
    );
  });

  it('is null for any other error', () => {
    expect(formatLimitError(new ApiError(400, 'x', 'BAD_REQUEST'), 'players')).toBeNull();
    expect(formatLimitError(new Error('network'), 'players')).toBeNull();
  });
});

describe('formatFollowError', () => {
  it.each([
    ['NOT_FOUND', 'This ladder no longer exists.'],
    [
      'GUILD_VIEW_NOT_FOLLOWABLE',
      "Guild ladders can't be followed. To join one, create a ladder for your guild.",
    ],
    ['VIEW_NOT_PUBLISHED', "This ladder is private, so it can't be followed."],
    [
      'TOO_MANY_FOLLOWED_VIEWS',
      'You follow the maximum number of ladders for this game. Unfollow one first.',
    ],
  ])('explains %s', (code, message) => {
    expect(formatFollowError(new ApiError(400, 'x', code))).toBe(message);
  });

  it('asks to try again for any other error', () => {
    const tryAgain = 'Failed to follow ladder — please try again';

    expect(formatFollowError(new ApiError(403, 'x', 'FORBIDDEN'))).toBe(tryAgain);
    expect(formatFollowError(new Error('network'))).toBe(tryAgain);
  });
});
