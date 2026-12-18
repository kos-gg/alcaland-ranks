import { SimpleView } from '@/features/views/api/view-types.ts';

export type ViewStatus = 'pending' | 'synced' | 'deleting' | 'incomplete' | 'unfollowing';

export interface View {
  operationId: string | null;
  simpleView: SimpleView;
  status: ViewStatus;
  /** Someone else's, kept in the list by the user. */
  isFollowed?: boolean;
}

/**
 * Whether deleting the ladder only takes the user out of its owners: a guild's always, any
 * other while it has more than one. The last owner to leave deletes it.
 */
export const isShared = ({
  owners,
  extraArguments,
}: Pick<SimpleView, 'owners' | 'extraArguments'>): boolean =>
  !!extraArguments?.isGuild || owners.length > 1;

/**
 * A page of the user's ladders with the ones they follow: marked if they are already there, as
 * an admin's list has everyone's, and added after the rest otherwise. Only an admin can have
 * more than one page, so there the followed ones are in another page and none is added.
 */
export function withFollowed(
  views: View[],
  followed: SimpleView[],
  unfollowingId: string | null,
  pageCount: number,
): View[] {
  const markFollowed = (view: View): View => ({
    ...view,
    isFollowed: true,
    status: view.simpleView.id === unfollowingId ? 'unfollowing' : view.status,
  });
  const followedIds = new Set(followed.map((v) => v.id));
  const listedIds = new Set(views.map((v) => v.simpleView.id));
  const missing = pageCount > 1 ? [] : followed.filter((v) => !listedIds.has(v.id));

  return [
    ...views.map((v) => (followedIds.has(v.simpleView.id) ? markFollowed(v) : v)),
    ...missing.map((v) => markFollowed({ operationId: null, simpleView: v, status: 'synced' })),
  ];
}
