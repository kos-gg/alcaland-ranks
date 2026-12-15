import { describe, it, expect } from 'vitest';
import { SimpleView } from '@/features/views/api/view-types.ts';
import { View, withFollowed } from './view.ts';

const ladder = (id: string): SimpleView => ({
  id,
  name: id,
  owners: ['kakoshi'],
  published: true,
  entitiesIds: [],
  game: 'LOL',
  featured: false,
});

const listed = (id: string): View => ({
  operationId: null,
  simpleView: ladder(id),
  status: 'synced',
});

describe('withFollowed', () => {
  it("adds the followed ladders after the user's own", () => {
    const views = withFollowed([listed('own')], [ladder('followed')], null, 1);

    expect(views).toEqual([listed('own'), { ...listed('followed'), isFollowed: true }]);
  });

  it("marks a followed ladder that is already in an admin's list, without repeating it", () => {
    const views = withFollowed([listed('a'), listed('b')], [ladder('a')], null, 1);

    expect(views).toEqual([{ ...listed('a'), isFollowed: true }, listed('b')]);
  });

  it('adds none when there are more pages, since they are in one of them', () => {
    const views = withFollowed([listed('a')], [ladder('b')], null, 2);

    expect(views).toEqual([listed('a')]);
  });

  it('says which one is being unfollowed', () => {
    const views = withFollowed([], [ladder('a'), ladder('b')], 'a', 1);

    expect(views.map((v) => v.status)).toEqual(['unfollowing', 'synced']);
  });
});
