import { test, expect } from '@playwright/test';
import { mockOwnViews } from '../../mocks/views';
import { mockStaticData, mockViewDetailApis } from '../../mocks/wow';
import { API, VALID_VIEW_ID } from '../../constants';

const MISSING_VIEW_ID = 'Xq4pL8sV';

test.describe('WoW ladder that cannot be opened', () => {
  test.beforeEach(async ({ page }) => {
    await mockStaticData(page);
    await mockOwnViews(page);
    await page.route(`${API}/views/${MISSING_VIEW_ID}/*`, (route) =>
      route.fulfill({ status: 404, json: { status: 404, code: 'NOT_FOUND' } }),
    );
  });

  test("a ladder that doesn't exist says so over the game's ladders", async ({ page }) => {
    await page.goto(`/wow/${MISSING_VIEW_ID}/frikis-y-un-calvo`);

    const dialog = page.getByRole('dialog', { name: 'Ladder not found' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL('/wow');

    await dialog.getByRole('button', { name: 'Understood' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Mythic+ ladders for your group' })).toBeVisible();
  });

  test('a link that is not a ladder says the same', async ({ page }) => {
    await page.goto('/wow/nope');

    await expect(page.getByRole('dialog', { name: 'Ladder not found' })).toBeVisible();
    await expect(page).toHaveURL('/wow');
  });

  test('going back does not reopen the missing ladder', async ({ page }) => {
    await page.goto('/wow');
    await page.goto(`/wow/${MISSING_VIEW_ID}`);
    await expect(page.getByRole('dialog', { name: 'Ladder not found' })).toBeVisible();

    await page.goBack();

    await expect(page).toHaveURL('/wow');
    await expect(page.getByRole('dialog', { name: 'Ladder not found' })).toBeHidden();
  });

  test("a ladder the backend fails to send stays, and the visitor is told", async ({ page }) => {
    await mockViewDetailApis(page);
    let requests = 0;
    await page.route(`${API}/views/${VALID_VIEW_ID}/data`, (route) => {
      requests += 1;
      return route.fulfill({ status: 500 });
    });
    await page.goto(`/wow/${VALID_VIEW_ID}`);

    await expect(page.getByRole('alert')).toHaveText("Couldn't load this ladder, please try again");
    await expect(page.locator('.spinner-overlay')).toBeHidden();
    await expect(page).toHaveURL(`/wow/${VALID_VIEW_ID}`);
    // Asked once more, then left alone: it used to be asked for again and again.
    await page.waitForTimeout(2000);
    expect(requests).toBe(2);
  });
});
