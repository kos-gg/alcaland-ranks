import { Dungeon, MythicPlusBestRun, WowProfile } from '@/games/wow/retail/api/wow-types.ts';

export const MURDER_ROW: Dungeon = {
  name: 'Murder Row',
  shortName: 'MR',
  dungeonId: 587,
  icon: 'https://cdn.raiderio.net/images/wow/icons/large/inv_achievement_dungeon_murderrow.jpg',
};

const MURDER_ROW_TIMER_MS = 1_980_999;

const murderRowRun = (
  spec: string,
  keyLevel: number,
  upgrades: number,
  clearTimeMs: number,
  score: number,
): MythicPlusBestRun => ({
  run: {
    runId: 0,
    dungeon: MURDER_ROW.name,
    shortName: MURDER_ROW.shortName,
    keyLevel,
    upgrades,
    dateCompleted: '2026-12-14T21:30:00.000Z',
    clearTimeMs,
    dungeonTimeMs: MURDER_ROW_TIMER_MS,
    score,
    url: '',
    affixes: [],
    spec: { id: 0, name: spec, role: 'dps' },
  },
  details: null,
});

const NO_RANKS = { world: 0, region: 0, realm: 0 };

const character = (
  id: number,
  name: string,
  characterClass: string,
  spec: string,
  bestRun: MythicPlusBestRun,
): WowProfile => ({
  id,
  name,
  realm: 'Tarren Mill',
  region: 'eu',
  score: null,
  class: characterClass,
  spec,
  quantile: 0,
  race: '',
  faction: '',
  equippedItemLevel: 0,
  alias: null,
  mythicPlusRanks: { overall: NO_RANKS, class: NO_RANKS, specs: [] },
  mythicPlusBestRuns: [bestRun],
  mythicPlusRecentRuns: [],
});

/** The example ladder's mage, where they stand this season. */
export const SAELITH: WowProfile = {
  ...character(1, 'Saelith', 'Mage', 'Frost', murderRowRun('Frost', 20, 2, 1_752_000, 478.6)),
  score: 4120,
  quantile: 0.42,
  mythicPlusRanks: {
    overall: { world: 1843, region: 712, realm: 38 },
    class: { world: 241, region: 96, realm: 5 },
    specs: [
      { name: 'Frost Mage', score: 4120, world: 168, region: 64, realm: 4 },
      { name: 'Fire Mage', score: 3870, world: 2410, region: 905, realm: 21 },
      { name: 'Arcane Mage', score: 0, world: 0, region: 0, realm: 0 },
    ],
  },
};

/** Saelith a day before: a few places lower, and less in Murder Row. */
export const SAELITH_BEFORE: WowProfile = {
  ...SAELITH,
  mythicPlusRanks: {
    overall: { world: 1910, region: 741, realm: 39 },
    class: { world: 255, region: 101, realm: 5 },
    specs: [
      { name: 'Frost Mage', score: 4040, world: 177, region: 68, realm: 5 },
      { name: 'Fire Mage', score: 3870, world: 2410, region: 905, realm: 21 },
      { name: 'Arcane Mage', score: 0, world: 0, region: 0, realm: 0 },
    ],
  },
  mythicPlusBestRuns: [murderRowRun('Frost', 19, 1, 1_841_000, 451.2)],
};

/** The example ladder's group in Murder Row, best first. */
export const MURDER_ROW_SCORES = [
  SAELITH,
  character(
    2,
    'Velkan',
    'Paladin',
    'Protection',
    murderRowRun('Protection', 20, 1, 1_921_000, 471.2),
  ),
  character(
    3,
    'Brakkor',
    'Death Knight',
    'Unholy',
    murderRowRun('Unholy', 19, 1, 1_890_000, 460.4),
  ),
  character(
    4,
    'Lunaria',
    'Druid',
    'Restoration',
    murderRowRun('Restoration', 18, 2, 1_700_000, 452.1),
  ),
  character(5, 'Nyx', 'Rogue', 'Outlaw', murderRowRun('Outlaw', 17, 0, 2_140_000, 421.3)),
].map((c) => ({ character: c, bestRun: c.mythicPlusBestRuns[0] }));
