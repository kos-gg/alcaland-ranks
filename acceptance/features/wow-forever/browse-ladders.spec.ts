import { test, expect } from '@playwright/test';
import { mockOwnViews } from '../../mocks/views';

test.describe('unauthenticated', () => {
  test.beforeEach(async ({ page }) => {
    await mockOwnViews(page);
  });

  test('tells the visitor what the site does, with an example ladder', async ({ page }) => {
    await page.goto('/wow-forever');
    await expect(page.getByRole('heading', { name: "Follow your group's adventure" })).toBeVisible();
    await expect(page.getByRole('figure', { name: 'Fresh Start Crew' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
  });

  test('sends the visitor to login to create a ladder', async ({ page }) => {
    await page.goto('/wow-forever');
    await page.getByRole('link', { name: 'Create a ladder' }).click();
    await expect(page).toHaveURL('/login');
  });
});
