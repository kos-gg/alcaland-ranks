import { test, expect } from '@playwright/test';
import { mockOwnViews } from '../../mocks/views';
import { API } from '../../constants';

const MISSING_VIEW_ID = 'Xq4pL8sV';

test.describe('WoW Forever ladder that cannot be opened', () => {
  test.beforeEach(async ({ page }) => {
    await mockOwnViews(page);
    await page.route(`${API}/views/${MISSING_VIEW_ID}/*`, (route) =>
      route.fulfill({ status: 404, json: { status: 404, code: 'NOT_FOUND' } }),
    );
  });

  test("a ladder that doesn't exist says so over the game's ladders", async ({ page }) => {
    await page.goto(`/wow-forever/${MISSING_VIEW_ID}/old-friends`);

    const dialog = page.getByRole('dialog', { name: 'Ladder not found' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL('/wow-forever');

    await dialog.getByRole('button', { name: 'Understood' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { name: "Follow your group's adventure" })).toBeVisible();
  });
});
