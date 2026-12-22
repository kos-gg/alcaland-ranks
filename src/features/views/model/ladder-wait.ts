/** When a ladder that is still being created or synced is said to be taking long. */
export const SLOW_AFTER_MS = 30_000;

const LADDER_LIMIT_MS = 60_000;
const GUILD_LIMIT_MS = 180_000;
const MS_PER_GUILD_MEMBER = 1_200;

/**
 * How long a ladder may take to be created or synced before the app stops waiting. A guild has as
 * long as its members need, up to a limit, which is also what it gets while their number is unknown.
 */
export const ladderLimitMs = (isGuild: boolean, memberCount?: number): number => {
  if (!isGuild) return LADDER_LIMIT_MS;
  if (memberCount === undefined) return GUILD_LIMIT_MS;
  return Math.min(LADDER_LIMIT_MS + memberCount * MS_PER_GUILD_MEMBER, GUILD_LIMIT_MS);
};
