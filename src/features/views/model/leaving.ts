/** What leaving a ladder comes to, by who owns it now. */
export type Leaving = 'not-an-owner' | 'last-owner' | 'leave';

/**
 * Someone no longer among the owners must not go on: for an admin, leaving deletes the ladder.
 * The last owner is asked first, since their leaving deletes it too.
 */
export const whenLeaving = (owners: string[], username: string | null): Leaving => {
  if (!username || !owners.includes(username)) return 'not-an-owner';
  return owners.length === 1 ? 'last-owner' : 'leave';
};
