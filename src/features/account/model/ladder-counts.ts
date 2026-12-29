import { SimpleView } from '@/features/views/api/view-types.ts';
import { GAMES, GameSlug, gameSlugOf } from '@/shared/game/game.ts';
import { Role } from '@/features/account/accountApi.ts';

const MAX_OWN_LADDERS_PER_GAME = 2;

export interface LadderCount {
  game: GameSlug;
  label: string;
  own: number;
  followed: number;
}

export const countLadders = (
  visible: SimpleView[],
  followed: SimpleView[],
  username: string,
): LadderCount[] => {
  const own = visible.filter(({ owners }) => owners.includes(username));
  const countIn = (ladders: SimpleView[], slug: GameSlug) =>
    ladders.filter(({ game }) => gameSlugOf(game) === slug).length;

  return GAMES.map(({ slug, label }) => ({
    game: slug,
    label,
    own: countIn(own, slug),
    followed: countIn(followed, slug),
  }));
};

export const maxOwnLadders = (roles: Role[]): number | null =>
  roles.includes('ADMIN') ? null : MAX_OWN_LADDERS_PER_GAME;

export const formatOwnCount = (own: number, max: number | null): string =>
  max === null ? String(own) : `${own} of ${max}`;
