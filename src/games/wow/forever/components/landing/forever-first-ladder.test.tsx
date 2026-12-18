import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ForeverFirstLadder } from './forever-first-ladder.tsx';

vi.mock('./forever-example-ladder.tsx', () => ({
  ForeverExampleLadder: () => <figure aria-label="Example ladder" />,
}));

describe('ForeverFirstLadder', () => {
  it('starts a ladder of characters from Track your friends', async () => {
    const onCreate = vi.fn();
    render(<ForeverFirstLadder onCreate={onCreate} />);

    await userEvent.click(screen.getByRole('button', { name: 'Track your friends' }));

    expect(onCreate).toHaveBeenCalledWith('characters');
  });

  it('starts a guild ladder from Add your guild', async () => {
    const onCreate = vi.fn();
    render(<ForeverFirstLadder onCreate={onCreate} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add your guild' }));

    expect(onCreate).toHaveBeenCalledWith('guild');
  });

  it('only explains a friend’s link, as there is nothing to press for it here', () => {
    render(<ForeverFirstLadder onCreate={vi.fn()} />);

    expect(screen.getByText('Got a link from a friend?')).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('shows what a ladder looks like beside the ways to start', () => {
    render(<ForeverFirstLadder onCreate={vi.fn()} />);

    expect(screen.getByRole('figure', { name: 'Example ladder' })).toBeInTheDocument();
  });
});
