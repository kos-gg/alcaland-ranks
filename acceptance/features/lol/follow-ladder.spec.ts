import { test, expect } from '@playwright/test';
import { LolPlayer } from '@/games/lol/api/lol-types';
import { seedAuth } from '../../mocks/account';
import { ladder, mockLadderBackend } from '../../mocks/ladders';
import { LolEntity, lolPlayer, mockDataDragon, rankedLeague } from '../../mocks/lol';
import { VALID_VIEW_ID } from '../../constants';

test.describe('League of Legends: following a ladder', () => {
  test("a user follows someone else's ladder, finds it in their list and unfollows it there", async ({
    page,
  }) => {
    await seedAuth(page);
    await mockDataDragon(page);
    await mockLadderBackend<LolPlayer, LolEntity>(page, {
      game: 'LOL',
      ladders: [],
      members: [lolPlayer('Faker', rankedLeague('CHALLENGER', 'I', 1200), undefined)],
      owner: null,
    });

    await page.goto(`/lol/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Follow', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Following' })).toBeEnabled();

    await page.goto('/lol');
    await expect(page.getByRole('button', { name: 'My Ladder Following sanxei' })).toBeVisible();

    await page.getByRole('button', { name: 'Unfollow ladder' }).click();
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
  });

  test('a user opens a ladder they follow from their list and unfollows it in its page', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockDataDragon(page);
    const backend = await mockLadderBackend<LolPlayer, LolEntity>(page, {
      game: 'LOL',
      ladders: [],
      members: [lolPlayer('Faker', rankedLeague('CHALLENGER', 'I', 1200), undefined)],
      owner: null,
    });
    backend.followed = [{ ...ladder('LOL'), owners: ['sanxei'] }];

    await page.goto('/lol');
    await page.getByRole('button', { name: 'My Ladder Following sanxei' }).click();
    await page.getByRole('button', { name: 'Following' }).click();

    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
    expect(backend.followed).toEqual([]);
  });
});
