import { SimpleView } from '@/features/views/api/view-types.ts';
import { GAMES, GameSlug, gameSlugOf } from '@/shared/game/game.ts';
import { Role } from '@/features/account/accountApi.ts';

const MAX_OWN_LADDERS_PER_GAME = 2;

export interface GameLadders {
  game: (typeof GAMES)[number];
  own: SimpleView[];
  followed: number;
}

export const groupByGame = (
  visible: SimpleView[],
  followed: SimpleView[],
  username: string,
): GameLadders[] => {
  const own = visible.filter(({ owners }) => owners.includes(username));
  const laddersIn = (ladders: SimpleView[], slug: GameSlug) =>
    ladders.filter(({ game }) => gameSlugOf(game) === slug);

  return GAMES.map((game) => ({
    game,
    own: laddersIn(own, game.slug),
    followed: laddersIn(followed, game.slug).length,
  }));
};

export const maxOwnLadders = (roles: Role[]): number | null =>
  roles.includes('ADMIN') ? null : MAX_OWN_LADDERS_PER_GAME;

export const formatOwnCount = (own: number, max: number | null): string =>
  max === null ? String(own) : `${own} of ${max}`;
