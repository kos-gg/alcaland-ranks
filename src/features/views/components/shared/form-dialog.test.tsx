import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FormDialog } from './form-dialog.tsx';
import { NameSearch } from './name-search.tsx';

const renderDialog = ({
  hasChanges = false,
  search,
}: { hasChanges?: boolean; search?: ReactNode } = {}) => {
  const onClose = vi.fn();
  render(
    <FormDialog
      title="Edit your ladder"
      submitLabel="Save"
      canSubmit
      hasChanges={hasChanges}
      onSubmit={vi.fn()}
      onClose={onClose}
    >
      {search}
      <input aria-label="Name" />
    </FormDialog>,
  );
  return onClose;
};

const clickOutside = () => userEvent.click(document.querySelector('.dialog-overlay')!);

describe('FormDialog', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens ready to type in its first field', () => {
    renderDialog();

    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('skips the search among the members, which is not a field to fill in', () => {
    renderDialog({ search: <NameSearch label="Search characters" value="" onChange={vi.fn()} /> });

    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('brings up no keyboard on a touch screen', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    renderDialog();

    expect(screen.getByLabelText('Name')).not.toHaveFocus();
  });

  it('closes on a click outside while there is nothing to lose', async () => {
    const onClose = renderDialog();

    await clickOutside();

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('with changes, stays on a click outside and closes on Escape or its button', async () => {
    const onClose = renderDialog({ hasChanges: true });

    await clickOutside();
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
