export const hasOpenPopupInside = (panel: HTMLElement | null): boolean =>
  panel?.querySelector('[role="listbox"]') != null;

/** The first field to fill in; a search among the ladder's members is not one. */
export const firstField = (panel: HTMLElement | null): HTMLInputElement | null =>
  panel?.querySelector<HTMLInputElement>('form input:not([type="search"])') ?? null;

export const hasTouchKeyboard = (): boolean => window.matchMedia('(pointer: coarse)').matches;
