import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import { DRUID, ExampleDetails, HUNTER, MAGE, SHAMAN, WARRIOR } from './example-details.ts';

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
  details: ExampleDetails;
}

const character = ({ hoursAgo, details, ...rest }: ExampleCharacter): ForeverCharacter => ({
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
  ...details,
});

/**
 * A made-up leveling group, as the ladder's data sends it. The names are made up; the gear,
 * talents, stats and professions are real Forever characters', so what opens is what a
 * ladder shows.
 */
export const EXAMPLE_CHARACTERS: ForeverCharacter[] = [
  character({
    name: 'Draka',
    surname: 'Windfury',
    characterClass: 'Warrior',
    race: 'Orc',
    gender: 'Female',
    level: 60,
    experience: 0,
    equippedItemLevel: 62,
    hoursAgo: 1,
    details: WARRIOR,
  }),
  character({
    name: 'Velkan',
    surname: 'Ashbrand',
    characterClass: 'Shaman',
    race: 'Orc',
    gender: 'Male',
    level: 60,
    experience: 0,
    equippedItemLevel: 61,
    hoursAgo: 3,
    details: SHAMAN,
  }),
  character({
    name: 'Rasha',
    surname: 'Oakshot',
    characterClass: 'Hunter',
    race: 'Orc',
    gender: 'Female',
    level: 60,
    experience: 0,
    equippedItemLevel: 60,
    hoursAgo: 2,
    details: HUNTER,
  }),
  character({
    name: 'Lunaria',
    surname: 'Thornwood',
    characterClass: 'Druid',
    race: 'Tauren',
    gender: 'Female',
    level: 60,
    experience: 0,
    equippedItemLevel: 55,
    hoursAgo: 5,
    details: DRUID,
  }),
  character({
    name: 'Mordel',
    surname: 'Dawnmere',
    characterClass: 'Mage',
    race: 'Undead',
    gender: 'Male',
    level: 44,
    experience: 14660,
    equippedItemLevel: 30,
    hoursAgo: 1,
    details: MAGE,
  }),
];

const before: Partial<Record<string, Pick<ForeverCharacter, 'level' | 'equippedItemLevel'>>> = {
  Draka: { level: 60, equippedItemLevel: 58 },
  Velkan: { level: 60, equippedItemLevel: 60 },
  Lunaria: { level: 59, equippedItemLevel: 55 },
  Mordel: { level: 42, equippedItemLevel: 28 },
};

/** The same group a day before, for the gains and the moves. */
export const EXAMPLE_SNAPSHOT: ForeverCharacter[] = EXAMPLE_CHARACTERS.map((c) => ({
  ...c,
  ...before[c.name],
}));
