import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DungeonGrid } from './dungeon-grid.tsx';
import { MythicPlusBestRun, WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';

vi.mock('./character-run.tsx', () => ({
  CharacterRun: ({
    character,
    isHighest,
    rank,
  }: {
    character: WowProfile;
    isHighest: boolean;
    rank?: number;
  }) => (
    <div data-testid={`run-${character.id}`} data-rank={rank}>
      {`${character.name}${isHighest ? ' *' : ''}`}
    </div>
  ),
}));

const DUNGEON = 'ARAK';

const season = {
  dungeons: [{ name: 'Ara-Kara', shortName: DUNGEON, dungeonId: 1, icon: 'i.png' }],
} as Season;

const makeBestRun = (score: number, clearTimeMs: number): MythicPlusBestRun =>
  ({ run: { shortName: DUNGEON, score, clearTimeMs: clearTimeMs } }) as MythicPlusBestRun;

const makeProfile = (id: number, name: string, bestRun?: MythicPlusBestRun): WowProfile =>
  ({ id, name, mythicPlusBestRuns: bestRun ? [bestRun] : [] }) as WowProfile;

const rowText = () => screen.getAllByTestId(/^run-/).map((row) => row.textContent);
const rowRanks = () => screen.getAllByTestId(/^run-/).map((row) => row.dataset.rank);

const gridOf = (profiles: WowProfile[], pickedClasses: string[] = [], search = '') => (
  <DungeonGrid
    profiles={profiles}
    cachedProfiles={[]}
    season={season}
    pickedClasses={pickedClasses}
    search={search}
    shownRun={null}
    onRunShown={() => {}}
  />
);

const renderGrid = (profiles: WowProfile[], pickedClasses?: string[], search?: string) =>
  render(gridOf(profiles, pickedClasses, search));

describe('DungeonGrid', () => {
  it('heads the dungeons with what each card lists', () => {
    renderGrid([makeProfile(1, 'Best', makeBestRun(300, 3000))]);

    expect(screen.getByRole('region', { name: 'Dungeons' })).toHaveTextContent(
      "Each character's best run, best first",
    );
  });

  it('sorts each dungeon by its own score, then by clear time', () => {
    const slow = makeProfile(1, 'Slow', makeBestRun(200, 2000));
    const fast = makeProfile(2, 'Fast', makeBestRun(200, 1000));
    const best = makeProfile(3, 'Best', makeBestRun(300, 3000));

    renderGrid([slow, fast, best]);

    expect(rowText()).toEqual(['Best *', 'Fast', 'Slow']);
  });

  it('keeps a dungeon leader on the card, however low they sit in the overall ladder', () => {
    const profiles = Array.from({ length: 15 }, (_, i) =>
      makeProfile(i + 1, `Char${i + 1}`, makeBestRun(100 + i, 1000)),
    );

    renderGrid(profiles);

    expect(screen.getAllByTestId(/^run-/)).toHaveLength(10);
    expect(rowText()[0]).toBe('Char15 *');
  });

  it('lists only the picked classes, without crowning their best run as the dungeon best', () => {
    const mage = { ...makeProfile(1, 'Jaina', makeBestRun(200, 1000)), class: 'Mage' };
    const slowMage = { ...makeProfile(2, 'Khadgar', makeBestRun(100, 1000)), class: 'Mage' };
    const paladin = { ...makeProfile(3, 'Uther', makeBestRun(300, 1000)), class: 'Paladin' };

    const { rerender } = renderGrid([mage, slowMage, paladin], ['Mage']);
    expect(rowText()).toEqual(['Jaina', 'Khadgar']);

    rerender(gridOf([mage, slowMage, paladin], ['Paladin']));
    expect(rowText()).toEqual(['Uther *']);

    rerender(gridOf([mage, slowMage, paladin], ['Mage', 'Paladin']));
    expect(rowText()).toEqual(['Uther *', 'Jaina', 'Khadgar']);
  });

  it('ranks each character among the whole group, whatever the classes picked', () => {
    const mage = { ...makeProfile(1, 'Jaina', makeBestRun(200, 1000)), class: 'Mage' };
    const slowMage = { ...makeProfile(2, 'Khadgar', makeBestRun(100, 1000)), class: 'Mage' };
    const paladin = { ...makeProfile(3, 'Uther', makeBestRun(300, 1000)), class: 'Paladin' };

    renderGrid([mage, slowMage, paladin], ['Mage']);

    expect(rowRanks()).toEqual(['2', '3']);
  });

  it('lists only those the search finds, each at their place in the group', () => {
    const jaina = makeProfile(1, 'Jaina', makeBestRun(200, 1000));
    const uther = makeProfile(2, 'Uther', makeBestRun(300, 1000));

    renderGrid([jaina, uther], [], 'jai');

    expect(rowText()).toEqual(['Jaina']);
    expect(rowRanks()).toEqual(['2']);
  });

  it('says so, in place of the cards, when the search finds nobody', () => {
    renderGrid([makeProfile(1, 'Jaina', makeBestRun(200, 1000))], [], 'zzz');

    expect(screen.getByText('No characters match.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Ara-Kara' })).not.toBeInTheDocument();
  });

  it('ranks nobody without a run in the dungeon', () => {
    renderGrid([makeProfile(1, 'Best', makeBestRun(300, 3000)), makeProfile(2, 'Idle')]);

    expect(rowRanks()).toEqual(['1', undefined]);
  });

  it('goes back to the first page when the class changes', async () => {
    const mages = Array.from({ length: 15 }, (_, i) => ({
      ...makeProfile(i + 1, `Mage${i + 1}`, makeBestRun(300 - i, 1000)),
      class: 'Mage',
    }));
    const { rerender } = renderGrid(mages);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(rowText()[0]).toBe('Mage11');

    rerender(gridOf(mages, ['Mage']));
    expect(rowText()[0]).toBe('Mage1 *');
  });
});
