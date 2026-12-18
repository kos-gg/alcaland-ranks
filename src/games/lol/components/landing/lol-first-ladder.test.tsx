import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LolFirstLadder } from './lol-first-ladder.tsx';

vi.mock('./lol-example-ladder.tsx', () => ({
  LolExampleLadder: () => <figure aria-label="Example ladder" />,
}));

describe('LolFirstLadder', () => {
  it('opens the create dialog from Track your friends', async () => {
    const onCreate = vi.fn();
    render(<LolFirstLadder onCreate={onCreate} />);

    await userEvent.click(screen.getByRole('button', { name: 'Track your friends' }));

    expect(onCreate).toHaveBeenCalled();
  });

  it('only explains a friend’s link, as there is nothing to press for it here', () => {
    render(<LolFirstLadder onCreate={vi.fn()} />);

    expect(screen.getByText('Got a link from a friend?')).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('shows what a ladder looks like beside the ways to start', () => {
    render(<LolFirstLadder onCreate={vi.fn()} />);

    expect(screen.getByRole('figure', { name: 'Example ladder' })).toBeInTheDocument();
  });
});
