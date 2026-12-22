import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from './ToastProvider.tsx';
import { useToast } from './toast.ts';

const Failures = () => {
  const { showError } = useToast();
  return (
    <>
      <button onClick={() => showError('Could not save')}>Fail</button>
      <button onClick={() => showError('Could not create', { isSticky: true })}>Fail badly</button>
    </>
  );
};

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Failures />
      </ToastProvider>,
    );
  });

  afterEach(() => vi.useRealTimers());

  it('takes an error away after a while', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');

    act(() => vi.advanceTimersByTime(4000));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps a sticky error until the user closes it', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Fail badly' }));

    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not create');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
