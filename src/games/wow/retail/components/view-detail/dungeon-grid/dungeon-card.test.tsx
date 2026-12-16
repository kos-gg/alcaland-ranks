import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DungeonCard, ShownRun } from './dungeon-card.tsx';
import { MythicPlusBestRun, WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';

vi.mock('./character-run.tsx', () => ({
  CharacterRun: ({
    character,
    isHighest,
    isShown,
  }: {
    character: WowProfile;
    isHighest: boolean;
    isShown: boolean;
  }) => (
    <div data-testid={`run-${character.id}`}>
      {`${character.name}${isHighest ? ' *' : ''}${isShown ? ' (shown)' : ''}`}
    </div>
  ),
}));

const dungeon: Season['dungeons'][number] = {
  name: 'Ara-Kara',
  shortName: 'ARAK',
  dungeonId: 1,
  icon: 'i.png',
};

const makeScore = (id: number, score: number) => ({
  character: { id, name: `Char${id}` } as WowProfile,
  bestRun: { run: { shortName: 'ARAK', score, clearTimeMs: 1000 } } as MythicPlusBestRun,
});

const makeScores = (count: number) =>
  Array.from({ length: count }, (_, i) => makeScore(i + 1, 300 - i));

const renderCard = (
  characterScores: ReturnType<typeof makeScores>,
  shownRun: ShownRun | null = null,
  onRunShown = () => {},
) =>
  render(
    <DungeonCard
      dungeon={dungeon}
      characterScores={characterScores}
      winningRun={characterScores[0].bestRun!.run}
      cachedProfiles={[]}
      shownRun={shownRun}
      onRunShown={onRunShown}
    />,
  );

const rowText = () => screen.getAllByTestId(/^run-/).map((row) => row.textContent);

describe('DungeonCard', () => {
  it('shows no pager while every character fits on one page', () => {
    renderCard(makeScores(10));

    expect(screen.getAllByTestId(/^run-/)).toHaveLength(10);
    expect(screen.queryByRole('navigation', { name: /pages$/i })).not.toBeInTheDocument();
  });

  it('pages this dungeon on its own', async () => {
    renderCard(makeScores(15));

    expect(screen.getAllByTestId(/^run-/)).toHaveLength(10);
    expect(screen.getByText('1–10 of 15')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.getByText('11–15 of 15')).toBeInTheDocument();
    expect(rowText()).toEqual(['Char11', 'Char12', 'Char13', 'Char14', 'Char15']);
  });

  it('crowns this dungeon leader on the first page', () => {
    renderCard(makeScores(15));

    expect(rowText()[0]).toBe('Char1 *');
  });

  it('turns to the page of a run asked for, scrolls to it and marks it', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const onRunShown = vi.fn();

    renderCard(makeScores(15), { characterId: 12, shortName: 'ARAK', pending: true }, onRunShown);

    expect(screen.getByText('11–15 of 15')).toBeInTheDocument();
    expect(screen.getByTestId('run-12')).toHaveTextContent('Char12 (shown)');
    expect(screen.getByText("Char12's best run")).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(onRunShown).toHaveBeenCalledOnce();
  });

  it('keeps its page and place for a run already shown, as when a new filter mounts it again', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderCard(makeScores(15), { characterId: 12, shortName: 'ARAK', pending: false });

    expect(screen.getByText('1–10 of 15')).toBeInTheDocument();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
