import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EntityRowActions } from './entity-row-actions.tsx';
import { EntityRowsList } from './entity-rows-list.tsx';

const renderRow = ({ status = 'draft' as const, canVerify = true } = {}) => {
  const onVerify = vi.fn();
  const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
  render(
    <form onSubmit={onSubmit}>
      <EntityRowsList>
        {[
          <div key="1">
            <input aria-label="Name" />
            <EntityRowActions
              status={status}
              noun="Player"
              canVerify={canVerify}
              onVerify={onVerify}
              canRemove
              onRemove={vi.fn()}
            />
          </div>,
        ]}
      </EntityRowsList>
      <button type="submit">Create</button>
    </form>,
  );
  return { onVerify, onSubmit };
};

describe('EntityRowsList', () => {
  it('adds the row on Enter, without sending the form', async () => {
    const { onVerify, onSubmit } = renderRow();

    await userEvent.type(screen.getByLabelText('Name'), 'Faker{Enter}');

    expect(onVerify).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does nothing on Enter while the row is incomplete', async () => {
    const { onVerify, onSubmit } = renderRow({ canVerify: false });

    await userEvent.type(screen.getByLabelText('Name'), 'Fak{Enter}');

    expect(onVerify).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not add on the Enter that confirms a Korean or Chinese character', () => {
    const { onVerify } = renderRow();

    fireEvent.keyDown(screen.getByLabelText('Name'), { key: 'Enter', isComposing: true });

    expect(onVerify).not.toHaveBeenCalled();
  });

  it('leaves the button that removes a row to its own Enter', async () => {
    const { onVerify } = renderRow();

    screen.getByTitle('Remove').focus();
    await userEvent.keyboard('{Enter}');

    expect(onVerify).not.toHaveBeenCalled();
  });
});
