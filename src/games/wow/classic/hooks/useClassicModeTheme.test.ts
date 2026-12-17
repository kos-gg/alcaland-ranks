import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useClassicModeTheme } from './useClassicModeTheme.ts';

const mark = () => document.documentElement.dataset.classicMode;

describe('useClassicModeTheme', () => {
  afterEach(() => {
    delete document.documentElement.dataset.classicMode;
  });

  it('puts an Era ladder on parchment, and takes it off when the ladder is left', () => {
    const { unmount } = renderHook(() => useClassicModeTheme('ERA'));
    expect(mark()).toBe('era');

    unmount();
    expect(mark()).toBeUndefined();
  });

  it("leaves a Hardcore ladder, and one whose mode isn't known yet, in the game's own look", () => {
    const { rerender } = renderHook(({ mode }) => useClassicModeTheme(mode), {
      initialProps: { mode: undefined as 'ERA_HARDCORE' | undefined },
    });
    expect(mark()).toBeUndefined();

    rerender({ mode: 'ERA_HARDCORE' });
    expect(mark()).toBeUndefined();
  });
});
