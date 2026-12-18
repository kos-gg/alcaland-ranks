import { ViewExtraArguments, ViewGroup } from '@/features/views/api/view-types.ts';
import { WowAppearance, WowItem, WowStats } from '@/games/wow/api/character-types.ts';

/** The WoW Classic a ladder follows. Each has its own realms and characters. */
export type ClassicMode = 'ERA' | 'ERA_HARDCORE' | 'ANNIVERSARY';

/** What a Classic ladder is kept with: the mode its characters are looked up in. */
export interface ClassicSettings extends ViewExtraArguments {
  type: 'wow_classic';
  mode: ClassicMode;
}

/** A Classic guild, in the mode it plays. */
export interface ClassicGroup extends ViewGroup {
  mode: ClassicMode;
}

/** A ladder's settings, when they are Classic's. */
export const classicSettings = (
  args: ViewExtraArguments | null | undefined,
): ClassicSettings | null => (args?.type === 'wow_classic' ? (args as ClassicSettings) : null);

/** A row of /views/{id}/data for WoW Classic. `id` is Blizzard's, not the entity's. */
export interface ClassicCharacter {
  type: 'wow_classic';
  id: number;
  name: string;
  /** The realm's name ("Nek'Rosh"), not its slug. */
  realm: string;
  region: string;
  level: number;
  /** Only Hardcore characters die. */
  isDead: boolean;
  isSelfFound: boolean;
  averageItemLevel: number;
  equippedItemLevel: number;
  characterClass: string;
  race: string;
  gender: string;
  faction: string;
  guild: string | null;
  experience: number;
  /** Only what is equipped: an empty slot is simply missing. */
  items: WowItem[];
  stats: WowStats;
  specializations: ClassicSpecializations;
  lastLogin: string;
  /** Blizzard's render of the character's face. */
  avatar: string | null;
  alias: string | null;
  /** What the 3D model is built from. Missing on characters synced before the backend sent it. */
  appearance?: WowAppearance | null;
}

export interface ClassicSpecializations {
  specializations: ClassicSpecialization[];
}

export interface ClassicSpecialization {
  name: string;
  points: number;
  talents: ClassicTalent[];
}

export interface ClassicTalent {
  id: number;
  rank: number;
}
