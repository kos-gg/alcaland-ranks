import { test, expect } from '@playwright/test';
import { mockOwnViews } from '../../mocks/views';

test.describe('unauthenticated', () => {
  test.beforeEach(async ({ page }) => {
    await mockOwnViews(page);
  });

  test('tells the visitor what the site does, with an example ladder of each mode', async ({
    page,
  }) => {
    await page.goto('/wow-classic');
    await expect(page.getByRole('heading', { name: "Your group's road to 60" })).toBeVisible();
    const hardcore = page.getByRole('figure', { name: 'One Life' });
    await expect(hardcore).toContainText('Dead');
    await expect(page.getByRole('heading', { name: 'Who is still standing' })).toBeVisible();

    await page.getByRole('group', { name: 'Mode of the example' }).getByRole('button', { name: 'Era' }).click();

    await expect(page.getByRole('figure', { name: 'Old Roads' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Who reached 60' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-classic-mode', 'era');
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
  });
});
