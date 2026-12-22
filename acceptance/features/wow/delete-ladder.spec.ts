import { test, expect } from '@playwright/test';
import { WowProfile } from '@/games/wow/retail/api/wow-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { VALID_VIEW_ID } from '../../constants';
import { mockStaticData, WowEntity } from '../../mocks/wow';

test.describe('WoW Retail: deleting a ladder', () => {
  test('the owner deletes a ladder from their list', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, { game: 'WOW' });

    await page.goto('/wow');
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeVisible();
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('a ladder is still being deleted when the user goes to another game and returns', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, { game: 'WOW' });
    backend.operationStatus = 'PENDING';

    await page.goto('/wow');
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Deleting...')).toBeVisible();
    await page.getByRole('link', { name: 'Forever' }).click();
    await expect(page.getByRole('heading', { name: 'Forever ladder tracker' })).toBeVisible();
    await page.getByRole('link', { name: 'Retail' }).click();

    await expect(page.getByText('Deleting...')).toBeVisible();
    backend.operationStatus = 'COMPLETED';
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();
  });

  test('the owner deletes a ladder from the ladder itself', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, { game: 'WOW' });

    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('My Ladder deleted')).toBeVisible();
    await expect(page).toHaveURL('/wow');
    expect(backend.deleted()).toBe(true);
  });

  test('going back to a ladder deleted from its page says it no longer exists', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockLadderBackend<WowProfile, WowEntity>(page, { game: 'WOW' });
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('My Ladder deleted')).toBeVisible();
    await expect(page).toHaveURL('/wow');

    await page.goBack();

    await expect(page.getByRole('dialog', { name: 'Ladder not found' })).toBeVisible();
    await expect(page).toHaveURL('/wow');
  });

  test('going back to a ladder deleted from the list says it no longer exists', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockLadderBackend<WowProfile, WowEntity>(page, { game: 'WOW' });
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.getByRole('link', { name: 'Back' }).click();
    await page.getByTitle('Delete ladder').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeHidden();

    await page.goBack();

    await expect(page.getByRole('dialog', { name: 'Ladder not found' })).toBeVisible();
    await expect(page).toHaveURL('/wow');
  });
});
