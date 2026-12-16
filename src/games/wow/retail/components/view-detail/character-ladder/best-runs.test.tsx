import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MythicPlusBestRun, Season } from '@/games/wow/retail/api/wow-types.ts';
import { BestRuns } from './best-runs.tsx';

const season = {
  dungeons: [
    { dungeonId: 1, name: 'Skyreach', shortName: 'SKY', icon: 'sky.jpg' },
    { dungeonId: 2, name: 'Pit of Saron', shortName: 'PIT', icon: 'pit.jpg' },
  ],
} as Season;

const bestRuns = [
  { run: { shortName: 'SKY', keyLevel: 16, upgrades: 2 }, details: null },
] as MythicPlusBestRun[];

describe('BestRuns', () => {
  it("shows each dungeon's best key, with its upgrades", () => {
    render(<BestRuns season={season} bestRuns={bestRuns} onShowRun={() => {}} />);

    expect(screen.getByRole('button', { name: /Skyreach/ })).toHaveTextContent('++16');
    expect(screen.getByText('No run')).toBeInTheDocument();
  });

  it('takes the visitor to the dungeon of the run they pick, and to none without a run', async () => {
    const onShowRun = vi.fn();
    render(<BestRuns season={season} bestRuns={bestRuns} onShowRun={onShowRun} />);

    await userEvent.click(screen.getByRole('button', { name: /Skyreach/ }));

    expect(onShowRun).toHaveBeenCalledWith('SKY');
    expect(screen.queryByRole('button', { name: /Pit of Saron/ })).toBeNull();
  });
});
