import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { CharacterProfile } from '@/games/wow/retail/api/character-api.ts';
import { wowStaticKey } from '@/games/wow/retail/api/wow-static.ts';
import { CharacterDetails } from './character-details.tsx';

const RANKS = { world: 1500, region: 700, realm: 12 };
const NO_RANKS = { world: 0, region: 0, realm: 0 };

const thrall: CharacterProfile = {
  id: 1,
  name: 'thrall',
  realm: 'Tarren Mill',
  region: 'eu',
  score: 3000,
  class: 'Shaman',
  spec: 'Enhancement',
  quantile: 1.2,
  race: 'Orc',
  faction: 'horde',
  equippedItemLevel: 330.6,
  mythicPlusRanks: { overall: RANKS, class: RANKS, specs: [] },
  mythicPlusBestRuns: [],
  mythicPlusRecentRuns: [],
};

const renderDetails = (changes: Partial<CharacterProfile> = {}) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(wowStaticKey(), {
    dungeons: [{ dungeonId: 1, name: 'Skyreach', shortName: 'SKY', icon: 'sky.jpg' }],
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CharacterDetails profile={{ ...thrall, ...changes }} />
    </QueryClientProvider>,
  );
};

describe('CharacterDetails', () => {
  it('shows the class, item level, score and rankings', () => {
    renderDetails();

    expect(screen.getByText('Enhancement Shaman')).toBeInTheDocument();
    expect(screen.getByText('330')).toBeInTheDocument();
    expect(screen.getAllByText('3,000')).toHaveLength(2);
    expect(screen.getByText('1.2%')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('#1,500');
  });

  it('says there is no score instead of a rank 0', () => {
    renderDetails({
      score: 0,
      quantile: 0,
      mythicPlusRanks: { overall: NO_RANKS, class: NO_RANKS, specs: [] },
    });

    expect(screen.getByText('No Mythic+ score this season')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByText(/of all players/)).toBeNull();
    expect(screen.queryByText('Best runs')).toBeNull();
  });

  it('copes without a spec or a quantile', () => {
    const { container } = renderDetails({ spec: '', quantile: null });

    expect(container.querySelector('dd')).toHaveTextContent(/^Shaman$/);
    expect(screen.queryByText(/of all players/)).toBeNull();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('copes without the recent runs, which the backend can leave out', () => {
    renderDetails({ mythicPlusRecentRuns: undefined });

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.queryByText('Recent runs')).toBeNull();
  });

  it('shows the best runs without leading to a dungeon grid', () => {
    renderDetails({
      mythicPlusBestRuns: [
        { run: { shortName: 'SKY', keyLevel: 16, upgrades: 2 }, details: null },
      ] as CharacterProfile['mythicPlusBestRuns'],
    });

    expect(screen.getByText('Skyreach').closest('li')).toHaveTextContent('++16');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
