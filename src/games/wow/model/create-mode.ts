/** Whether a new Warcraft ladder is built from characters or follows a whole guild. */
export type CreateMode = 'characters' | 'guild';

/** The mode a create dialog starts in, as asked for by the page that opened it. */
export const createModeOf = (start: string | undefined): CreateMode =>
  start === 'guild' ? 'guild' : 'characters';
