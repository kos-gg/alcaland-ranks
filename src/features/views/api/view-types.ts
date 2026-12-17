/** The WoW Classic a ladder follows. Each has its own realms and characters. */
export type ClassicMode = 'ERA' | 'ERA_HARDCORE' | 'ANNIVERSARY';

export interface WowExtraArguments {
  type: 'wow';
  isGuild: boolean;
}

export interface WowClassicExtraArguments {
  type: 'wow_classic';
  mode: ClassicMode;
  isGuild: boolean;
}

export type ViewExtraArguments = WowExtraArguments | WowClassicExtraArguments;

/** The guild a ladder follows, named as a new ladder of it would be. */
export interface ViewGroup {
  type: 'wow' | 'wow_forever';
  name: string;
  region: string;
  /** Not in WoW Forever, whose guilds have none. */
  realm?: string;
  /** Only in WoW Classic. */
  mode?: ClassicMode;
  blizzardId: number;
}

export interface ViewDataResponse<T> {
  viewName: string;
  /** Null when the ladder isn't a guild's. */
  group: ViewGroup | null;
  data: T[];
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

export interface OperationResult {
  id: string;
  status: OperationStatus;
  resourceId?: string;
}
