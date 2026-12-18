import { test, expect } from '@playwright/test';
import { mockOwnViews } from '../../mocks/views';
import { mockDataDragon } from '../../mocks/lol';

test.describe('unauthenticated', () => {
  test.beforeEach(async ({ page }) => {
    await mockOwnViews(page);
    await mockDataDragon(page);
  });

  test('tells the visitor what the site does, with an example ladder in either queue', async ({
    page,
  }) => {
    await page.goto('/lol');
    await expect(page.getByRole('heading', { name: "Your group's ranked climb" })).toBeVisible();
    const example = page.getByRole('figure', { name: 'Friday Night Squad' });
    await expect(example).toContainText('Ranked Solo/Duo');
    await expect(example).toContainText('Diamond II');

    await page
      .getByRole('group', { name: 'Queue of the example' })
      .getByRole('button', { name: 'Flex' })
      .click();

    await expect(example).toContainText('Ranked Flex');
    await expect(example).toContainText('Platinum II');
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
  });

  test('opens one of the example player’s games to show both sides of the lane', async ({
    page,
  }) => {
    await page.goto('/lol');
    await page
      .locator('article', { has: page.getByRole('heading', { name: 'Every game, and who they faced' }) })
      .getByRole('button')
      .first()
      .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Kitsune Rush');
    await expect(dialog).toContainText('Opponent');
  });
});
