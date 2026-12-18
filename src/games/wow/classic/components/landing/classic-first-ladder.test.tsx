import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClassicFirstLadder } from './classic-first-ladder.tsx';

vi.mock('./classic-example-ladder.tsx', () => ({
  ClassicExampleLadder: ({ onMode }: { onMode: (mode: string) => void }) => (
    <figure aria-label="Example ladder">
      <button onClick={() => onMode('ERA')}>Era</button>
    </figure>
  ),
}));

describe('ClassicFirstLadder', () => {
  afterEach(() => delete document.documentElement.dataset.classicMode);

  it('starts a ladder of characters from Track your friends', async () => {
    const onCreate = vi.fn();
    render(<ClassicFirstLadder onCreate={onCreate} />);

    await userEvent.click(screen.getByRole('button', { name: 'Track your friends' }));

    expect(onCreate).toHaveBeenCalledWith('characters');
  });

  it('starts a guild ladder from Add your guild', async () => {
    const onCreate = vi.fn();
    render(<ClassicFirstLadder onCreate={onCreate} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add your guild' }));

    expect(onCreate).toHaveBeenCalledWith('guild');
  });

  it('only explains a friend’s link, as there is nothing to press for it here', () => {
    render(<ClassicFirstLadder onCreate={vi.fn()} />);

    expect(screen.getByText('Got a link from a friend?')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /link from a friend/ })).not.toBeInTheDocument();
  });

  it('dresses the page as Era when the example shows Era', async () => {
    render(<ClassicFirstLadder onCreate={vi.fn()} />);
    expect(document.documentElement.dataset.classicMode).toBeUndefined();

    await userEvent.click(screen.getByRole('button', { name: 'Era' }));

    expect(document.documentElement.dataset.classicMode).toBe('era');
  });
});
