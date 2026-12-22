export const hasOpenPopupInside = (panel: HTMLElement | null): boolean =>
  panel?.querySelector('[role="listbox"]') != null;

export const firstField = (panel: HTMLElement | null): HTMLInputElement | null =>
  panel?.querySelector<HTMLInputElement>('form input:not([type="search"])') ?? null;

export const hasTouchKeyboard = (): boolean => window.matchMedia('(pointer: coarse)').matches;
