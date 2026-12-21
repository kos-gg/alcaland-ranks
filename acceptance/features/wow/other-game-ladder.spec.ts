import { test, expect } from '@playwright/test';
import { mockDataDragon } from '../../mocks/lol';
import { mockViewDetailApis, viewData } from '../../mocks/wow';
import { VALID_VIEW_ID } from '../../constants';

test('a WoW ladder opened under another game opens in WoW', async ({ page }) => {
  await mockDataDragon(page);
  await mockViewDetailApis(page, { ...viewData, game: 'WOW' });

  await page.goto(`/lol/${VALID_VIEW_ID}/my-ladder`);

  await expect(page).toHaveURL(`/wow/${VALID_VIEW_ID}/my-ladder`);
  await expect(page.getByText('Arthas').first()).toBeVisible();
});
