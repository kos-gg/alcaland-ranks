export interface ExampleCharacter {
  name: string;
  characterClass: string;
  realm: string;
  score: number;
  /** Places moved since the last update: up is positive. */
  moved: number;
  /** M+ score gained in the last 24 hours. */
  gained: number;
}

/** The example ladder's group, best first. */
export const EXAMPLE_CHARACTERS: ExampleCharacter[] = [
  {
    name: 'Saelith',
    characterClass: 'Mage',
    realm: 'Tarren Mill',
    score: 4120,
    moved: 1,
    gained: 86,
  },
  {
    name: 'Brakkor',
    characterClass: 'Death Knight',
    realm: 'Ragnaros',
    score: 3890,
    moved: -1,
    gained: 12,
  },
  {
    name: 'Lunaria',
    characterClass: 'Druid',
    realm: 'Tarren Mill',
    score: 3610,
    moved: 0,
    gained: 0,
  },
  {
    name: 'Velkan',
    characterClass: 'Paladin',
    realm: 'Sanguino',
    score: 3450,
    moved: 2,
    gained: 140,
  },
  { name: 'Nyx', characterClass: 'Rogue', realm: 'Sanguino', score: 3120, moved: -1, gained: 0 },
  {
    name: 'Ilyra',
    characterClass: 'Priest',
    realm: 'Ragnaros',
    score: 2640,
    moved: -1,
    gained: 31,
  },
];
