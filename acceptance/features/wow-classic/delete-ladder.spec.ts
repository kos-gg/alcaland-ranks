import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { VALID_VIEW_ID } from '../../constants';
import { ClassicEntity } from '../../mocks/wow-classic';

test.describe('WoW Classic: deleting a ladder', () => {
  test('the owner deletes a ladder from their list', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
    });

    await page.goto('/wow-classic');
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeVisible();
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('the owner deletes a ladder from the ladder itself', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('My Ladder deleted')).toBeVisible();
    await expect(page).toHaveURL('/wow-classic');
    expect(backend.deleted()).toBe(true);
  });
});
