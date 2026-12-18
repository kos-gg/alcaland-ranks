import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { LadderRowExpanded } from './ladder-row-expanded.tsx';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';

// The API sends 0 for every standing a character has not earned, so a profile
// with no score arrives full of zeroes rather than nulls.
const makeProfile = (score: number | null, quantile: number, rank: number): WowProfile => ({
  id: 1,
  name: 'Arthas',
  realm: 'Tarren Mill',
  region: 'eu',
  score,
  quantile,
  race: 'Human',
  faction: 'alliance',
  equippedItemLevel: 330,
  alias: null,
  class: 'Warrior',
  spec: 'Fury',
  mythicPlusBestRuns: [],
  mythicPlusRecentRuns: [],
  mythicPlusRanks: {
    overall: { world: rank, region: rank, realm: rank },
    class: { world: rank, region: rank, realm: rank },
    specs: [{ name: 'Fury', score: score ?? 0, world: rank, region: rank, realm: rank }],
  },
});

const renderExpanded = (character: WowProfile, cachedCharacter?: WowProfile) =>
  render(
    <LadderRowExpanded
      character={character}
      cachedCharacter={cachedCharacter}
      season={null}
      onShowRun={() => {}}
    />,
  );

describe('LadderRowExpanded', () => {
  it('reports the percentile and rankings for a scored character', () => {
    renderExpanded(makeProfile(2500, 3.42, 1234));

    expect(screen.getByText('3.42%')).toBeInTheDocument();
    expect(screen.getByText('Rankings')).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'By spec' })).toBeInTheDocument();
    expect(screen.getAllByText('#1,234').length).toBeGreaterThan(0);
  });

  it('claims no standing for a character with no score', () => {
    renderExpanded(makeProfile(0, 0, 0));

    // Rendering the zeroes would read as the best results there are — "Top
    // 0.00%" and "#0" — rather than the absent ones they mean.
    expect(screen.queryByText(/of all players/)).not.toBeInTheDocument();
    expect(screen.queryByText('Rankings')).not.toBeInTheDocument();
    expect(screen.queryByText('By spec')).not.toBeInTheDocument();
    expect(screen.queryAllByText('#0')).toHaveLength(0);
  });

  it('claims no standing while a character is still syncing', () => {
    renderExpanded(makeProfile(null, 0, 0));

    expect(screen.queryByText(/of all players/)).not.toBeInTheDocument();
    expect(screen.queryByText('Rankings')).not.toBeInTheDocument();
    expect(screen.queryByText('By spec')).not.toBeInTheDocument();
    expect(screen.queryAllByText('#0')).toHaveLength(0);
  });

  it('reads the percentile without trailing zeroes', () => {
    renderExpanded(makeProfile(2500, 1.2, 1234));

    expect(screen.getByText(/of all players this season/)).toHaveTextContent(
      'Top 1.2% of all players this season',
    );
  });

  it('heads the rankings with the region and the realm, and marks places gained and lost', () => {
    renderExpanded(makeProfile(2500, 3.42, 1000), makeProfile(2500, 3.42, 1022));
    const table = screen.getByRole('table');

    expect(within(table).getByRole('columnheader', { name: 'Europe' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Tarren Mill' })).toBeInTheDocument();
    expect(within(table).getAllByText('▲22').length).toBeGreaterThan(0);

    renderExpanded(makeProfile(2500, 3.42, 1040), makeProfile(2500, 3.42, 1000));
    expect(screen.getAllByText('▼40').length).toBeGreaterThan(0);
  });

  it('opens the recent runs from the button beside the percentile', async () => {
    renderExpanded(makeProfile(2500, 3.42, 1234));
    const toggle = screen.getByRole('button', { name: 'Recent runs' });

    expect(screen.queryByText('No recent run data')).not.toBeInTheDocument();
    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('No recent run data')).toBeInTheDocument();
  });
});
