import { WowItem, WowStats } from '@/games/wow/api/character-types.ts';
import { WowProfessions } from '@/games/wow/forever/api/forever-types.ts';

const ICON = 'https://render.worldofwarcraft.com/forever-eu/icons/56/';

const PRICE = (gold: string, silver: string, copper: string) => ({
  header: 'Sell Price:',
  gold,
  silver,
  copper,
});

const item = (
  item: Omit<WowItem, 'icon' | 'binding' | 'requiredLevel' | 'spells' | 'enchantments'> & {
    icon: number;
    binding?: string | null;
    requiredLevel?: number;
    spells?: string[];
    enchantments?: string[];
  },
): WowItem => ({
  binding: 'Binds when picked up',
  requiredLevel: 0,
  spells: [],
  enchantments: [],
  ...item,
  icon: `${ICON}${item.icon}.jpg`,
});

const profession = (
  id: number,
  name: string,
  skillPoints: number,
  maxSkillPoints: number,
  icon: number,
) => ({ id, name, skillPoints, maxSkillPoints, icon: `${ICON}${icon}.jpg` });

const NO_WEAPON = { minDamage: 0, maxDamage: 0, speed: 2, dps: 0 };

const stats = (
  s: Omit<WowStats, 'spellPenetration'> & { spellPenetration?: number },
): WowStats => ({
  spellPenetration: 0,
  ...s,
});

/** Some of a protection warrior's gear at 60, as Blizzard describes each item. */
export const WARRIOR_GEAR: WowItem[] = [
  item({
    id: 22411,
    slot: 'Head',
    quality: 'Rare',
    name: 'Helm of the Executioner',
    level: 63,
    requiredLevel: 58,
    itemSubclass: 'Plate',
    armor: '534 Armor',
    stats: ['+15 Strength', '+23 Stamina', '+15 Hit'],
    sellPrice: PRICE('3', '1', '73'),
    durability: 'Durability 66 / 80',
    weaponStats: null,
    icon: 133069,
    enchantments: ['Enchanted: HP +150'],
  }),
  item({
    id: 226867,
    slot: 'Shoulders',
    quality: 'Rare',
    name: 'Pauldrons of Heroism',
    level: 65,
    itemSubclass: 'Plate',
    armor: '507 Armor',
    stats: ['+10 Agility', '+12 Strength', '+18 Stamina', '+5 Defense'],
    sellPrice: PRICE('5', '0', '0'),
    durability: 'Durability 71 / 80',
    weaponStats: null,
    icon: 135061,
  }),
  item({
    id: 12895,
    slot: 'Chest',
    quality: 'Epic',
    name: 'Breastplate of the Chromatic Flight',
    level: 62,
    itemSubclass: 'Plate',
    armor: '706 Armor',
    stats: ['+15 Agility', '+20 Strength', '+27 Stamina', '+6 Defense', '+10 Fire Resistance'],
    sellPrice: PRICE('5', '11', '84'),
    durability: 'Durability 144 / 165',
    weaponStats: null,
    icon: 132744,
    enchantments: ['Enchanted: +10 Stamina'],
  }),
  item({
    id: 226871,
    slot: 'Feet',
    quality: 'Epic',
    name: 'Sabatons of Heroism',
    level: 60,
    itemSubclass: 'Plate',
    armor: '470 Armor',
    stats: ['+12 Strength', '+26 Stamina', '+3 Defense', '+7 Hit'],
    sellPrice: PRICE('3', '44', '96'),
    durability: 'Durability 68 / 75',
    weaponStats: null,
    icon: 132584,
    enchantments: ['Enchanted: Stamina +7'],
  }),
  item({
    id: 226870,
    slot: 'Hands',
    quality: 'Epic',
    name: 'Handguards of Heroism',
    level: 55,
    itemSubclass: 'Plate',
    armor: '393 Armor',
    stats: ['+11 Strength', '+20 Stamina', '+5 Defense', '+12 Dodge'],
    sellPrice: PRICE('1', '75', '81'),
    durability: 'Durability 52 / 55',
    weaponStats: null,
    icon: 132960,
    enchantments: ['Enchanted: Strength +10'],
  }),
  item({
    id: 19325,
    slot: 'Ring 2',
    quality: 'Epic',
    name: "Don Julio's Band",
    level: 60,
    requiredLevel: 55,
    itemSubclass: 'Miscellaneous',
    armor: null,
    stats: ['+10 Stamina', '+10 Hit', '+14 Critical Strike', '+14 Attack Power'],
    sellPrice: PRICE('18', '88', '88'),
    durability: null,
    weaponStats: null,
    icon: 133377,
  }),
  item({
    id: 280022,
    slot: 'Main Hand',
    quality: 'Rare',
    name: 'Scaleguard Scimitar',
    level: 63,
    requiredLevel: 58,
    itemSubclass: 'Sword',
    armor: null,
    stats: ['+8 Stamina', '+14 Attack Power', '+12 Block Value'],
    sellPrice: PRICE('5', '71', '56'),
    durability: 'Durability 80 / 90',
    weaponStats: {
      damage: '63 - 119 Damage',
      dps: '(41.4 damage per second)',
      attackSpeed: 'Speed 2.20',
    },
    icon: 135343,
    enchantments: ['Enchanted: Crusader'],
  }),
  item({
    id: 19321,
    slot: 'Off Hand',
    quality: 'Epic',
    name: 'The Immovable Object',
    level: 60,
    requiredLevel: 60,
    itemSubclass: 'Shield',
    armor: '2,291 Armor',
    stats: ['+14 Stamina', '+25 Block Value'],
    sellPrice: PRICE('15', '90', '59'),
    durability: 'Durability 95 / 120',
    weaponStats: null,
    icon: 135835,
    enchantments: ['Enchanted: Stamina +9'],
  }),
];

/** The same warrior's character pane. */
export const WARRIOR_STATS: WowStats = stats({
  health: 7184,
  resource: { type: 'Rage', value: 100 },
  strength: 250,
  agility: 132,
  intellect: 27,
  stamina: 365,
  spirit: 48,
  attackPower: 716,
  mainHandStats: { minDamage: 193.06572, maxDamage: 254.66571, speed: 2.2, dps: 101.75714 },
  offHandStats: NO_WEAPON,
  meleeCrit: 12.6,
  rangedCrit: 6.56,
  spellCrit: 1,
  spellPower: 0,
  manaRegen: 0,
  manaRegenCombat: 0,
  armor: 6424,
  defense: 347,
  dodge: 9.411246,
  parry: 10.88,
  block: 11.88,
  resistances: { fire: 18, shadow: 8, nature: 8, arcane: 8, frost: 8 },
});

/** A hunter's professions at 60. */
export const HUNTER_PROFESSIONS: WowProfessions = {
  primaries: [
    profession(393, 'Skinning', 300, 300, 134366),
    profession(202, 'Engineering', 300, 300, 136243),
  ],
  secondaries: [
    profession(185, 'Cooking', 2, 75, 133971),
    profession(356, 'Fishing', 136, 225, 136245),
    profession(129, 'First Aid', 40, 75, 135966),
  ],
};
