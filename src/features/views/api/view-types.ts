/**
 * What a game keeps with a ladder of its own, sent and read back as is. Shared code only reads
 * whether it is a guild's; each game reads the rest, by its `type`.
 */
export interface ViewExtraArguments {
  type: string;
  isGuild: boolean;
  [setting: string]: unknown;
}

/** The guild a ladder follows, named as a new ladder of it would be. */
export interface ViewGroup {
  /** The entity type a new ladder of it is asked for with. */
  type: string;
  name: string;
  region: string;
  /** Not in WoW Forever, whose guilds have none. */
  realm?: string;
  blizzardId: number;
  /** What else the game names its guilds by, such as WoW Classic's mode. */
  [setting: string]: unknown;
}

export interface ViewDataResponse<T> {
  viewName: string;
  /** Null when the ladder isn't a guild's. */
  group: ViewGroup | null;
  data: T[];
  game: Game;
  /** The ladder's own, as its owners get them from /views/{id}; missing when it has none. */
  extraArguments?: ViewExtraArguments | null;
}

export interface ViewMetadata {
  totalCount?: number | null;
}

export type Game = 'WOW' | 'LOL' | 'WOW_FOREVER' | 'WOW_CLASSIC';

export type VerifyResult = 'valid' | 'invalid' | 'unverified';

export interface GuildVerifyResult {
  result: VerifyResult;
  /** The view that already tracks this guild. */
  viewId: string | null;
}

export interface SimpleView {
  id: string;
  name: string;
  /** The first one created it. Only a guild's ladder can have more. */
  owners: string[];
  published: boolean;
  entitiesIds: number[];
  game: Game;
  featured: boolean;
  extraArguments?: ViewExtraArguments | null;
  lastSyncedAt?: string | null;
}

export interface ViewResponse {
  owners: string[];
  extraArguments?: ViewExtraArguments | null;
}

export interface GetViewsResponse {
  metadata?: ViewMetadata | null;
  records: SimpleView[];
}

export type OperationStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

/** Named as each game does: a surname in WoW Forever, a tag in League of Legends. */
export interface UncheckedEntity {
  name: string;
}

export interface OperationResult {
  id: string;
  status: OperationStatus;
  resourceId?: string;
  /** The entities left out of the ladder because the backend could not check that they exist. */
  uncheckedEntities?: UncheckedEntity[];
}
