import { userRequest } from '@/shared/api/httpClient.ts';
import { Game, ViewExtraArguments, ViewGroup } from '@/features/views/api/view-types.ts';
import { View } from '@/features/views/model/view.ts';
import { GameSlug } from '@/shared/game/game.ts';

export interface NewLadder {
  name: string;
  /** As the game sends them. */
  entities: ({ type: string } & Record<string, unknown>)[];
  game: Game;
  extraArguments?: ViewExtraArguments | null;
}

interface CreatedLadder {
  /** As the landing lists it until the backend has synced it. */
  view: View;
  /** Its guild already had a ladder, so the user is being added to that one. */
  isJoining: boolean;
}

const gameOf = ({ type, mode }: ViewGroup): Game => {
  if (type === 'wow_forever') return 'WOW_FOREVER';
  return mode ? 'WOW_CLASSIC' : 'WOW';
};

/** The ladder to ask for to join the one a guild already has. */
export const toGuildLadder = (group: ViewGroup, name: string): NewLadder => {
  const { type, name: guildName, region, realm, mode } = group;
  return {
    name,
    entities: [{ type, name: guildName, region, ...(realm && { realm }), ...(mode && { mode }) }],
    game: gameOf(group),
    extraArguments: mode
      ? { type: 'wow_classic', mode, isGuild: true }
      : { type: 'wow', isGuild: true },
  };
};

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

/** A link to become one more owner of a ladder: for one person, within the hour. */
export interface LadderInvitation {
  token: string;
  expiresAt: string;
}

export const inviteToLadder = (viewId: string): Promise<LadderInvitation> =>
  userRequest<LadderInvitation>('POST', `/views/${viewId}/invitations`);

/** The ladder's page, which offers whoever opens it to accept the invitation. */
export const invitationUrl = (game: GameSlug, viewId: string, token: string): string =>
  `${window.location.origin}/${game}/${viewId}?invite=${encodeURIComponent(token)}`;

/** Makes the user one more owner of a ladder they were invited to: gives the operation to wait on. */
export const acceptLadderInvitation = async (viewId: string, token: string): Promise<string> => {
  const { id } = await userRequest<{ id: string }>('POST', `/views/${viewId}/invitations/accept`, {
    token,
  });
  return id;
};
