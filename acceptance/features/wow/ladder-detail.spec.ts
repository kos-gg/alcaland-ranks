import { test, expect } from '@playwright/test';
import { seedAuth } from '../../mocks/account';

import { makeLadder, mockEntitiesExist, mockViewDetailApis } from '../../mocks/wow';
import { API, VALID_VIEW_ID } from '../../constants';

test.describe('WoW ladder detail', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockViewDetailApis(page);
    await mockEntitiesExist(page);
  });

  test('a ladder row expands from the keyboard and tabs on to its menu', async ({ page }) => {
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.locator('.ladder-row-toggle').first().focus();

    await page.keyboard.press('Enter');
    await expect(page.locator('.ladder-row-expanded')).toBeVisible();

    // The menu button is a sibling of the expander, not nested inside it, so
    // Tab reaches it rather than it being swallowed by the row.
    await page.keyboard.press('Tab');
    await expect(page.locator('.char-menu-btn').first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
  });

  test('renders the character ladder and dungeon grid', async ({ page }) => {
    await page.goto(`/wow/${VALID_VIEW_ID}`);

    await expect(page.getByRole('button', { name: 'Ladder', exact: true })).toBeVisible();
    await expect(page.getByText('Arthas').first()).toBeVisible();
    await expect(page.getByText('Siege of Boralus')).toBeVisible();
  });

  test('picking a class in the ladder filters the dungeons too', async ({ page }) => {
    const { viewName, data } = makeLadder(4);
    const classes = ['Mage', 'Paladin', 'Mage', 'Paladin'];
    await page.route(`${API}/views/${VALID_VIEW_ID}/data`, (route) =>
      route.fulfill({
        json: { viewName, data: data.map((c, i) => ({ ...c, class: classes[i] })) },
      }),
    );
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    const dungeon = page.locator('.dungeon-card');

    await page.getByRole('button', { name: 'Mage', exact: true }).click();

    await expect(page.locator('.ladder-character-name')).toHaveText(['Char1', 'Char3']);
    await expect(dungeon.locator('.character-run-name')).toHaveText(['Char3', 'Char1']);
    // The best run of the dungeon is Char4's, a Paladin.
    await expect(dungeon.locator('.crown-icon')).toHaveCount(0);

    await page.getByRole('button', { name: 'Mage', exact: true }).click();
    await expect(dungeon.locator('.character-run-name')).toHaveCount(4);
  });

  test('searching a character in the ladder filters the dungeons too', async ({ page }) => {
    await page.route(`${API}/views/${VALID_VIEW_ID}/data`, (route) =>
      route.fulfill({ json: makeLadder(4) }),
    );
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    const dungeon = page.locator('.dungeon-card');

    await page.getByRole('searchbox', { name: 'Search character' }).fill('char3');

    await expect(page.locator('.ladder-character-name')).toHaveText(['Char3']);
    await expect(dungeon.locator('.character-run-name')).toHaveText(['Char3']);

    await page.getByRole('button', { name: 'Ladder', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Search character' }).fill('');
    await expect(dungeon.locator('.character-run-name')).toHaveCount(4);
  });

  test('the ladder and each dungeon card page independently', async ({ page }) => {
    await page.route(`${API}/views/${VALID_VIEW_ID}/data`, (route) =>
      route.fulfill({ json: makeLadder(15) }),
    );
    await page.goto(`/wow/${VALID_VIEW_ID}`);

    const ladder = page.locator('.ladder-card');
    const dungeon = page.locator('.dungeon-card');

    await expect(page.locator('.ladder-row')).toHaveCount(10);
    await expect(ladder.getByText('1–10 of 15')).toBeVisible();

    await expect(dungeon.locator('.character-run-name').first()).toHaveText('Char15');
    await expect(dungeon.locator('.crown-icon')).toBeVisible();

    await ladder.getByRole('button', { name: 'Next page' }).click();

    await expect(ladder.getByText('11–15 of 15')).toBeVisible();
    await expect(page.locator('.ladder-character-name')).toHaveText([
      'Char11',
      'Char12',
      'Char13',
      'Char14',
      'Char15',
    ]);
    await expect(dungeon.getByText('1–10 of 15')).toBeVisible();
    await expect(dungeon.locator('.character-run-name').first()).toHaveText('Char15');

    await dungeon.getByRole('button', { name: 'Next page' }).click();

    await expect(dungeon.getByText('11–15 of 15')).toBeVisible();
    await expect(dungeon.locator('.character-run-name')).toHaveText([
      'Char5',
      'Char4',
      'Char3',
      'Char2',
      'Char1',
    ]);
    await expect(ladder.getByText('11–15 of 15')).toBeVisible();
  });

  test("picking one of a character's best runs shows it in its dungeon, on its page", async ({ page }) => {
    await page.route(`${API}/views/${VALID_VIEW_ID}/data`, (route) =>
      route.fulfill({ json: makeLadder(15) }),
    );
    await page.goto(`/wow/${VALID_VIEW_ID}`);
    const dungeon = page.locator('.dungeon-card');

    // Char1 leads the ladder but has the lowest key in the dungeon: last, on its second page.
    await page.getByText('Char1', { exact: true }).click();
    await page.getByRole('button', { name: /Siege of Boralus.*show in the dungeons/ }).click();

    await expect(dungeon).toBeInViewport();
    await expect(dungeon.getByText('11–15 of 15')).toBeVisible();
    await expect(dungeon.locator('.character-run.shown .character-run-name')).toHaveText('Char1');
    // Marked for a moment only.
    await expect(dungeon.locator('.character-run.shown')).toHaveCount(0, { timeout: 5000 });
  });
});
