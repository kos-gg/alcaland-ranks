import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';

const HOUR = 60 * 60 * 1000;

interface ExampleCharacter {
  name: string;
  surname: string;
  characterClass: string;
  race: string;
  gender: string;
  level: number;
  experience: number;
  equippedItemLevel: number;
  /** When they last played. */
  hoursAgo: number;
}

const character = ({ hoursAgo, ...rest }: ExampleCharacter): ForeverCharacter => ({
  type: 'wow_forever',
  id: 0,
  region: 'eu',
  averageItemLevel: rest.equippedItemLevel,
  faction: 'Horde',
  guild: 'Ashen Road',
  ruleset: 'PvP',
  lastLogin: new Date(Date.now() - hoursAgo * HOUR).toISOString(),
  alias: null,
  ...rest,
});

/** A made-up leveling group, as the ladder's data sends it. */
export const EXAMPLE_CHARACTERS: ForeverCharacter[] = [
  character({
    name: 'Daxan',
    surname: 'Windfury',
    characterClass: 'Warrior',
    race: 'Orc',
    gender: 'Male',
    level: 60,
    experience: 0,
    equippedItemLevel: 58,
    hoursAgo: 2,
  }),
  character({
    name: 'Saelith',
    surname: 'Dawnmere',
    characterClass: 'Mage',
    race: 'Undead',
    gender: 'Female',
    level: 58,
    experience: 145600,
    equippedItemLevel: 51,
    hoursAgo: 1,
  }),
  character({
    name: 'Lunaria',
    surname: 'Thornwood',
    characterClass: 'Druid',
    race: 'Tauren',
    gender: 'Female',
    level: 57,
    experience: 78000,
    equippedItemLevel: 49,
    hoursAgo: 5,
  }),
  character({
    name: 'Velkan',
    surname: 'Ashbrand',
    characterClass: 'Shaman',
    race: 'Troll',
    gender: 'Male',
    level: 55,
    experience: 27100,
    equippedItemLevel: 47,
    hoursAgo: 3,
  }),
  character({
    name: 'Nyx',
    surname: 'Shadeveil',
    characterClass: 'Rogue',
    race: 'Undead',
    gender: 'Male',
    level: 54,
    experience: 153000,
    equippedItemLevel: 46,
    hoursAgo: 30,
  }),
  character({
    name: 'Torvin',
    surname: 'Oakshot',
    characterClass: 'Hunter',
    race: 'Tauren',
    gender: 'Male',
    level: 49,
    experience: 42400,
    equippedItemLevel: 41,
    hoursAgo: 8,
  }),
];

const before: Partial<Record<string, Pick<ForeverCharacter, 'level' | 'equippedItemLevel'>>> = {
  Saelith: { level: 56, equippedItemLevel: 49 },
  Lunaria: { level: 56, equippedItemLevel: 49 },
  Velkan: { level: 52, equippedItemLevel: 44 },
  Torvin: { level: 47, equippedItemLevel: 40 },
  Daxan: { level: 60, equippedItemLevel: 55 },
};

/** The same group a day before, for the gains and the moves. */
export const EXAMPLE_SNAPSHOT: ForeverCharacter[] = EXAMPLE_CHARACTERS.map((c) => ({
  ...c,
  ...before[c.name],
}));
