import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { ladder, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: following a ladder', () => {
  test("a user follows someone else's ladder, finds it in their list and unfollows it there", async ({
    page,
  }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Follow', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Following' })).toBeEnabled();

    await page.goto('/wow-classic');
    await expect(page.getByRole('button', { name: 'My Ladder Following sanxei' })).toBeVisible();

    await page.getByRole('button', { name: 'Unfollow ladder' }).click();
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
  });

  test('a user opens a ladder they follow from their list and unfollows it in its page', async ({
    page,
  }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
    });
    backend.followed = [{ ...ladder('WOW_CLASSIC'), owners: ['sanxei'] }];

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'My Ladder Following sanxei' }).click();
    await page.getByRole('button', { name: 'Following' }).click();

    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
    expect(backend.followed).toEqual([]);
  });

  test('a user who tries to follow the ladder of a guild is told how to join it', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
      isGuild: true,
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Follow', exact: true }).click();

    await expect(page.getByText("Guild ladders can't be followed.")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
  });
});
