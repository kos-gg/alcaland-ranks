export const SLOW_AFTER_MS = 30_000;

const LADDER_LIMIT_MS = 60_000;
const GUILD_LIMIT_MS = 180_000;
const MS_PER_GUILD_MEMBER = 1_200;

export const ladderLimitMs = (isGuild: boolean, memberCount?: number): number => {
  if (!isGuild) return LADDER_LIMIT_MS;
  if (memberCount === undefined) return GUILD_LIMIT_MS;
  return Math.min(LADDER_LIMIT_MS + memberCount * MS_PER_GUILD_MEMBER, GUILD_LIMIT_MS);
};
