import { userRequest } from '@/shared/api/httpClient.ts';
import { Game, ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { View } from '@/features/views/model/view.ts';

export interface NewLadder {
  name: string;
  /** As the game sends them. */
  entities: { type: string }[];
  game: Game;
  extraArguments?: ViewExtraArguments | null;
}

interface CreatedLadder {
  /** As the landing lists it until the backend has synced it. */
  view: View;
  /** Its guild already had a ladder, so the user is being added to that one. */
  isJoining: boolean;
}

/** Creates a ladder, or joins the one its guild already has. */
export async function createLadder({
  name,
  entities,
  game,
  extraArguments,
}: NewLadder): Promise<CreatedLadder> {
  const {
    id: operationId,
    type,
    resourceId,
  } = await userRequest<{ id: string; type: string; resourceId: string }>('POST', '/views', {
    name,
    entities,
    published: true,
    featured: false,
    game,
    ...(extraArguments && { extraArguments }),
  });

  const view: View = {
    operationId,
    simpleView: {
      id: resourceId,
      name,
      owners: [],
      published: true,
      entitiesIds: entities.map((_, i) => i),
      game,
      featured: false,
      extraArguments,
    },
    status: 'pending',
  };

  return { view, isJoining: type === 'VIEW_OWNER_TO_BE_JOINED' };
}
