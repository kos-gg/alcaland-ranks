import { test, expect } from '@playwright/test';
import { LolPlayer } from '@/games/lol/api/lol-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { VALID_VIEW_ID } from '../../constants';
import { LolEntity } from '../../mocks/lol';

test.describe('League of Legends: deleting a ladder', () => {
  test('the owner deletes a ladder from their list', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<LolPlayer, LolEntity>(page, { game: 'LOL' });

    await page.goto('/lol');
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeVisible();
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('the owner deletes a ladder from the ladder itself', async ({ page }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<LolPlayer, LolEntity>(page, { game: 'LOL' });

    await page.goto(`/lol/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('My Ladder deleted')).toBeVisible();
    await expect(page).toHaveURL('/lol');
    expect(backend.deleted()).toBe(true);
  });
});
