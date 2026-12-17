import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { WARRIOR_GEAR, WARRIOR_STATS } from '@/games/wow/landing/example-warrior.ts';

const HOUR = 60 * 60 * 1000;

interface ExampleCharacter {
  id: number;
  name: string;
  characterClass: string;
  race: string;
  gender: string;
  level: number;
  experience: number;
  isDead?: boolean;
  isSelfFound?: boolean;
  /** When they last played. */
  hoursAgo: number;
}

const group =
  (realm: string, guild: string, faction: string) =>
  ({
    hoursAgo,
    isDead = false,
    isSelfFound = false,
    ...rest
  }: ExampleCharacter): ClassicCharacter => ({
    type: 'wow_classic',
    realm,
    region: 'eu',
    isDead,
    isSelfFound,
    averageItemLevel: rest.level,
    equippedItemLevel: rest.level,
    faction,
    guild,
    items: [],
    stats: WARRIOR_STATS,
    specializations: { specializations: [] },
    lastLogin: new Date(Date.now() - hoursAgo * HOUR).toISOString(),
    avatar: null,
    alias: null,
    ...rest,
  });

const hardcore = group('Soulseeker', 'Last Light', 'Horde');
const era = group('Firemaw', 'Old Roads', 'Alliance');

export interface ExampleLadder {
  name: string;
  characters: ClassicCharacter[];
  /** The same group a day before, for the gains and the moves. */
  snapshot: ClassicCharacter[];
}

const withBefore = (
  characters: ClassicCharacter[],
  before: Record<string, number>,
): ClassicCharacter[] => characters.map((c) => ({ ...c, level: before[c.name] ?? c.level }));

const HARDCORE_CHARACTERS = [
  hardcore({
    id: 1,
    name: 'Grukka',
    characterClass: 'Warrior',
    race: 'Orc',
    gender: 'Female',
    level: 60,
    experience: 0,
    isSelfFound: true,
    hoursAgo: 1,
  }),
  hardcore({
    id: 2,
    name: 'Brannoc',
    characterClass: 'Druid',
    race: 'Tauren',
    gender: 'Male',
    level: 58,
    experience: 61200,
    hoursAgo: 2,
  }),
  hardcore({
    id: 3,
    name: 'Ishvara',
    characterClass: 'Priest',
    race: 'Troll',
    gender: 'Female',
    level: 52,
    experience: 48300,
    hoursAgo: 4,
  }),
  hardcore({
    id: 4,
    name: 'Mokta',
    characterClass: 'Hunter',
    race: 'Orc',
    gender: 'Male',
    level: 47,
    experience: 20400,
    hoursAgo: 3,
  }),
  hardcore({
    id: 5,
    name: 'Sennick',
    characterClass: 'Rogue',
    race: 'Undead',
    gender: 'Male',
    level: 41,
    experience: 30100,
    isDead: true,
    hoursAgo: 30,
  }),
  hardcore({
    id: 6,
    name: 'Velra',
    characterClass: 'Mage',
    race: 'Undead',
    gender: 'Female',
    level: 33,
    experience: 9800,
    isSelfFound: true,
    hoursAgo: 1,
  }),
];

const ERA_CHARACTERS = [
  era({
    id: 11,
    name: 'Aldric',
    characterClass: 'Paladin',
    race: 'Human',
    gender: 'Male',
    level: 60,
    experience: 0,
    hoursAgo: 2,
  }),
  era({
    id: 12,
    name: 'Liriel',
    characterClass: 'Druid',
    race: 'Night Elf',
    gender: 'Female',
    level: 60,
    experience: 0,
    hoursAgo: 1,
  }),
  era({
    id: 13,
    name: 'Thessa',
    characterClass: 'Mage',
    race: 'Gnome',
    gender: 'Female',
    level: 58,
    experience: 86000,
    hoursAgo: 5,
  }),
  era({
    id: 14,
    name: 'Borin',
    characterClass: 'Hunter',
    race: 'Dwarf',
    gender: 'Male',
    level: 55,
    experience: 41200,
    hoursAgo: 3,
  }),
  era({
    id: 15,
    name: 'Maelis',
    characterClass: 'Priest',
    race: 'Human',
    gender: 'Female',
    level: 49,
    experience: 12700,
    hoursAgo: 8,
  }),
];

/** A made-up group for each mode, with only what the ladder's rows show: nothing to open. */
export const EXAMPLE_LADDERS: Partial<Record<ClassicMode, ExampleLadder>> = {
  ERA_HARDCORE: {
    name: 'One Life',
    characters: HARDCORE_CHARACTERS,
    snapshot: withBefore(HARDCORE_CHARACTERS, { Brannoc: 57, Ishvara: 50, Velra: 30 }),
  },
  ERA: {
    name: 'Old Roads',
    characters: ERA_CHARACTERS,
    snapshot: withBefore(ERA_CHARACTERS, { Liriel: 59, Thessa: 57, Borin: 55, Maelis: 48 }),
  },
};

/** Two of the Hardcore group with their gear and stats, for the glimpses under the ladder. */
export const EXAMPLE_WARRIOR: ClassicCharacter = { ...HARDCORE_CHARACTERS[0], items: WARRIOR_GEAR };

export const EXAMPLE_DRUID: ClassicCharacter = {
  ...HARDCORE_CHARACTERS[1],
  stats: {
    ...WARRIOR_STATS,
    strength: 96,
    agility: 71,
    intellect: 112,
    stamina: 143,
    spirit: 104,
  },
};
