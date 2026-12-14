import { test, expect } from '@playwright/test';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types';
import { seedAuth } from '../../mocks/account';
import { ladder, mockLadderBackend } from '../../mocks/ladders';
import { foreverCharacter, ForeverEntity, mockWowhead } from '../../mocks/wow-forever';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Forever: following a ladder', () => {
  test("a user follows someone else's ladder, finds it in their list and unfollows it there", async ({
    page,
  }) => {
    await seedAuth(page);
    await mockWowhead(page);
    await mockLadderBackend<ForeverCharacter, ForeverEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      owner: null,
    });

    await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Follow', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Following' })).toBeEnabled();

    await page.goto('/wow-forever');
    await expect(page.getByRole('button', { name: 'My Ladder Following sanxei' })).toBeVisible();

    await page.getByRole('button', { name: 'Unfollow ladder' }).click();
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
  });

  test('a user opens a ladder they follow from their list and unfollows it in its page', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockWowhead(page);
    const backend = await mockLadderBackend<ForeverCharacter, ForeverEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      owner: null,
    });
    backend.followed = [{ ...ladder('WOW_FOREVER'), owners: ['sanxei'] }];

    await page.goto('/wow-forever');
    await page.getByRole('button', { name: 'My Ladder Following sanxei' }).click();
    await page.getByRole('button', { name: 'Following' }).click();

    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
    expect(backend.followed).toEqual([]);
  });

  test('a user who tries to follow the ladder of a guild is told how to join it', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockWowhead(page);
    await mockLadderBackend<ForeverCharacter, ForeverEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      owner: null,
      isGuild: true,
    });

    await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Follow', exact: true }).click();

    await expect(page.getByText("Guild ladders can't be followed.")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
  });
});
