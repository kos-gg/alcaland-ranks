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

  test("the example ladder's rows are to look at only: they open nothing", async ({ page }) => {
    await page.goto('/wow-forever');
    const example = page.getByRole('figure', { name: 'Fresh Start Crew' });
    await expect(example.getByText('Draka Windfury')).toBeVisible();
    await expect(example.locator('[aria-expanded]')).toHaveCount(0);
  });

  test('gives a glimpse of what opens under a character', async ({ page }) => {
    await page.goto('/wow-forever');
    const peeks = page.getByRole('region', { name: 'Everything about your companions' });
    for (const title of ['The gear they wear', 'Their stats', 'Their professions', 'Their talents']) {
      await expect(peeks.getByRole('heading', { name: title })).toBeVisible();
    }
    await expect(peeks.getByRole('img', { name: /A shaman's talents/ })).toBeVisible();
  });

  test('sends the visitor to login to create a ladder', async ({ page }) => {
    await page.goto('/wow-forever');
    await page.getByRole('link', { name: 'Sign in to create a ladder' }).click();
    await expect(page).toHaveURL('/login');
  });
});
