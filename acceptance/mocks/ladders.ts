import { Page, Route } from '@playwright/test';
import {
  Game,
  GetViewsResponse,
  OperationResult,
  OperationStatus,
  SimpleView,
  ViewDataResponse,
  ViewExtraArguments,
  ViewGroup,
  ViewResponse,
} from '@/features/views/api/view-types';
import { TaskResponse } from '@/features/views/api/taskApi';
import { LadderInvitation } from '@/features/views/api/viewApi';
import { TEST_ACCESS_TOKEN } from './account';
import { makeSimpleView } from './views';
import { API, VALID_VIEW_ID } from '../constants';

/**
 * What the app sends to create or edit a ladder: the contract, written down here because the
 * app builds it inline. `E` is a member as the game sends them.
 */
export interface LadderRequest<E> {
  name: string;
  entities: E[];
  published: boolean;
  featured: boolean;
  game: Game;
  extraArguments?: ViewExtraArguments;
}

export interface SyncRequest {
  type: 'CACHE_GAME_VIEW_DATA_TASK';
  arguments: { viewId: string };
}

interface Options<M> {
  game: Game;
  /** The ladders in the owner's list; by default the one the tests open, VALID_VIEW_ID. */
  ladders?: SimpleView[];
  /** The ladder's members, as /views/{id}/data sends them. */
  members?: M[];
  /** The members as they were in the last snapshot, which the gains are counted from. */
  membersBefore?: M[];
  /** Who owns the ladder; null answers 403, as for someone else's ladder. */
  owner?: string | null;
  isGuild?: boolean;
  /** The guild being added already has a ladder, VALID_VIEW_ID, that `sanxei` owns. */
  isGuildTracked?: boolean;
  /** The guild the ladder follows, as /data sends it; asking for a ladder of it joins this one. */
  group?: ViewGroup | null;
  /** The ladder's settings, for a game that has its own; by default, only whether it is a guild's. */
  extraArguments?: ViewExtraArguments;
}

/**
 * The backend behind one game's ladders, keeping their state so a journey can change it as
 * the real one would (an operation finishing, a sync bringing new members) and read back what
 * the app sent. `M` is a member as /data sends them, `E` as the app sends them.
 */
export interface LadderBackend<M, E> {
  ladders: SimpleView[];
  /** The ladders of others the user follows. */
  followed: SimpleView[];
  /** Who owns VALID_VIEW_ID, which only answers its detail to `testuser` as one of them. */
  owners: string[];
  members: M[];
  /** What every create, edit and delete operation answers when polled. */
  operationStatus: OperationStatus;
  uncheckedMembers: { name: string }[];
  isSyncStuck: boolean;
  /** The members a sync brings, once it starts. */
  membersAfterSync: M[] | null;
  /** The token of the invitation to VALID_VIEW_ID that can still be accepted: once. */
  invitation: string | null;

  created(): LadderRequest<E> | undefined;
  edited(): LadderRequest<E> | undefined;
  syncRequested(): SyncRequest | undefined;
  deleted(): boolean;
  accepted(): { token: string } | undefined;
}

/** A ladder of the owner's list. */
export const ladder = (game: Game, id = VALID_VIEW_ID, name = 'My Ladder'): SimpleView =>
  makeSimpleView(id, name, ['testuser'], game);

const CREATED_ID = 'created-ladder';

export async function mockLadderBackend<M, E>(
  page: Page,
  { game, ladders, members = [], membersBefore = [], owner = 'testuser', isGuild = false, isGuildTracked = false, group = null, extraArguments }: Options<M>,
): Promise<LadderBackend<M, E>> {
  const sent: { method: string; path: string; body: unknown }[] = [];
  const bodyOf = <T>(method: string, path: string) =>
    sent.find((r) => r.method === method && r.path === path)?.body as T | undefined;

  const backend: LadderBackend<M, E> = {
    ladders: ladders ?? [ladder(game)],
    followed: [],
    owners:
      owner === null
        ? ['sanxei']
        : (ladders?.find((l) => l.id === VALID_VIEW_ID)?.owners ?? [owner]),
    members,
    operationStatus: 'COMPLETED',
    uncheckedMembers: [],
    isSyncStuck: false,
    membersAfterSync: null,
    invitation: null,
    created: () => bodyOf('POST', '/views'),
    edited: () => bodyOf('PUT', `/views/${VALID_VIEW_ID}`),
    syncRequested: () => bodyOf('POST', '/tasks'),
    deleted: () => sent.some((r) => r.method === 'DELETE' && r.path === `/views/${VALID_VIEW_ID}`),
    accepted: () => bodyOf('POST', `/views/${VALID_VIEW_ID}/invitations/accept`),
  };
  const ladderName = () => backend.ladders.find((l) => l.id === VALID_VIEW_ID)?.name ?? 'My Ladder';
  const reply = <T>(route: Route, body: T) => route.fulfill({ json: body });

  await page.route(`${API}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');
    const method = request.method();
    const body: unknown = request.postData() ? request.postDataJSON() : null;
    sent.push({ method, path, body });

    if (path === '/views' && method === 'GET') {
      if (url.searchParams.get('game') !== game.toLowerCase()) return route.fallback();
      if (url.searchParams.get('followed') === 'true') {
        return reply<GetViewsResponse>(route, { records: backend.followed });
      }
      const pageNumber = Number(url.searchParams.get('page') ?? 1);
      const limit = Number(url.searchParams.get('limit') ?? backend.ladders.length);
      const start = (pageNumber - 1) * limit;
      return reply<GetViewsResponse>(route, {
        metadata: { totalCount: backend.ladders.length },
        records: backend.ladders.slice(start, start + limit),
      });
    }
    if (path === '/views' && method === 'POST') {
      const { name, extraArguments } = body as LadderRequest<E>;
      if (isGuildTracked || group) {
        backend.owners = ['sanxei', 'testuser'];
        backend.ladders.push({ ...ladder(game, VALID_VIEW_ID, name), owners: backend.owners, extraArguments });
        return reply(route, { id: 'op-join', type: 'VIEW_OWNER_TO_BE_JOINED', resourceId: VALID_VIEW_ID });
      }
      backend.ladders.push({ ...ladder(game, CREATED_ID, name), extraArguments });
      return reply(route, { id: 'op-create', type: 'VIEW_TO_BE_CREATED', resourceId: CREATED_ID });
    }
    if (path === `/views/${VALID_VIEW_ID}` && method === 'GET') {
      if (!backend.owners.includes('testuser')) return route.fulfill({ status: 403 });
      return reply<ViewResponse>(route, {
        owners: backend.owners,
        extraArguments: extraArguments ?? (isGuild ? { type: 'wow', isGuild: true } : null),
      });
    }
    if (path === `/views/${VALID_VIEW_ID}` && method === 'PUT') {
      return reply(route, { id: 'op-edit' });
    }
    if (path === `/views/${VALID_VIEW_ID}` && method === 'DELETE') {
      backend.ladders = backend.ladders.filter((l) => l.id !== VALID_VIEW_ID);
      backend.owners = backend.owners.filter((o) => o !== 'testuser');
      return reply(route, { id: 'op-delete' });
    }
    if (path === `/views/${VALID_VIEW_ID}/invitations` && method === 'POST') {
      backend.invitation = 'invite-token';
      return reply<LadderInvitation>(route, {
        token: backend.invitation,
        expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
      });
    }
    if (path === `/views/${VALID_VIEW_ID}/invitations/accept` && method === 'POST') {
      if ((body as { token: string }).token !== backend.invitation) {
        return route.fulfill({ status: 404, json: { code: 'INVITATION_NOT_VALID' } });
      }
      const name = ladderName();
      backend.invitation = null;
      backend.owners = [...backend.owners, 'testuser'];
      backend.ladders.push({ ...ladder(game, VALID_VIEW_ID, name), owners: backend.owners });
      return reply(route, { id: 'op-accept', type: 'VIEW_OWNER_TO_BE_JOINED', resourceId: VALID_VIEW_ID });
    }
    if (path === `/views/${VALID_VIEW_ID}/follow`) {
      backend.followed = method === 'PUT' ? [{ ...ladder(game), owners: ['sanxei'], extraArguments }] : [];
      return route.fulfill({ status: 204 });
    }
    const isGone = backend.deleted() && backend.owners.length === 0;
    if (isGone && path.startsWith(`/views/${VALID_VIEW_ID}`)) {
      return route.fulfill({ status: 404, json: { status: 404, code: 'NOT_FOUND' } });
    }
    if (path === `/views/${VALID_VIEW_ID}/data`) {
      return reply<ViewDataResponse<M>>(route, {
        viewName: ladderName(),
        group,
        game,
        data: backend.members,
        ...(extraArguments && { extraArguments }),
      });
    }
    if (path === `/views/${VALID_VIEW_ID}/cached-data`) {
      return reply<ViewDataResponse<M>>(route, {
        viewName: ladderName(),
        group,
        game,
        data: membersBefore,
        ...(extraArguments && { extraArguments }),
      });
    }
    const operation = path.match(/^\/operations\/(.+)$/);
    if (operation) {
      return reply<OperationResult>(route, {
        id: operation[1],
        status: backend.operationStatus,
        resourceId: CREATED_ID,
        uncheckedEntities: backend.uncheckedMembers,
      });
    }
    if (path === '/tasks' && method === 'POST') {
      if (request.headers().authorization !== `Bearer ${TEST_ACCESS_TOKEN}`) {
        return route.fulfill({ status: 403, json: { code: 'FORBIDDEN' } });
      }
      backend.members = backend.membersAfterSync ?? backend.members;
      return reply(route, { id: 'sync-task' });
    }
    if (path === '/tasks/sync-task') {
      // Running at the first poll, done at the next: the button says it is syncing in between.
      const polls = sent.filter((r) => r.path === path).length;
      return reply<TaskResponse>(route, {
        id: 'sync-task',
        type: 'CACHE_GAME_VIEW_DATA_TASK',
        taskStatus: {
          status: polls > 1 && !backend.isSyncStuck ? 'SUCCESSFUL' : 'PENDING',
          retryAfter: new Date(Date.now() + 60_000).toISOString(),
        },
        inserted: new Date().toISOString(),
      });
    }
    // Everyone a ladder is made with exists.
    if (path === '/entities/exists') {
      const { entities } = body as { entities: E[] };
      return reply(route, { exist: entities, nonExisting: [], unchecked: [] });
    }
    if (path === '/entities/groups/exists') {
      return reply(route, {
        group: { ...(body as object), blizzardId: 1 },
        viewId: isGuildTracked ? VALID_VIEW_ID : null,
      });
    }
    return route.fallback();
  });

  return backend;
}
