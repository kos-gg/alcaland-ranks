import { test, expect } from '@playwright/test';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { VALID_VIEW_ID } from '../../constants';
import { ForeverEntity } from '../../mocks/wow-forever';

test.describe('WoW Forever: deleting a ladder', () => {
  test('the owner deletes a ladder from their list', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ForeverCharacter, ForeverEntity>(page, {
      game: 'WOW_FOREVER',
    });

    await page.goto('/wow-forever');
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeVisible();
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('the owner deletes a ladder from the ladder itself', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ForeverCharacter, ForeverEntity>(page, {
      game: 'WOW_FOREVER',
    });

    await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('My Ladder deleted')).toBeVisible();
    await expect(page).toHaveURL('/wow-forever');
    expect(backend.deleted()).toBe(true);
  });
});
