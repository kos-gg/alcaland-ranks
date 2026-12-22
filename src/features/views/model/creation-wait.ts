/** When a ladder still being created is offered to be opened as it is. */
export const USABLE_AFTER_MS = 30_000;

const LADDER_LIMIT_MS = 60_000;
const MS_PER_GUILD_MEMBER = 1_200;
const UNKNOWN_GUILD_LIMIT_MS = 180_000;

/**
 * How long a ladder may take to be created before the app stops waiting. A guild has as long as
 * its members need, once the backend has said how many there are.
 */
export const creationLimitMs = (isGuild: boolean, memberCount?: number): number => {
  if (!isGuild) return LADDER_LIMIT_MS;
  if (memberCount === undefined) return UNKNOWN_GUILD_LIMIT_MS;
  return LADDER_LIMIT_MS + memberCount * MS_PER_GUILD_MEMBER;
};
