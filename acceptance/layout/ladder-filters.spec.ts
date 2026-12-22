// Layout rule: picking a filter shows the button that clears them, which takes its room from the
// search. The icons once moved to make room for it, and the next click fell on another filter.
import { test, expect } from '@playwright/test';
import { seedAuth } from '../mocks/account';
import { mockForeverLadder } from '../mocks/wow-forever';
import { VALID_VIEW_ID } from '../constants';

test("a ladder's filters stay in place while they are picked", async ({ page }) => {
  await seedAuth(page);
  await mockForeverLadder(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
  const mage = page.getByRole('button', { name: 'Mage', exact: true });
  const before = await mage.boundingBox();

  await mage.click();

  await expect(page.getByRole('button', { name: 'Clear filters' })).toBeVisible();
  expect(await mage.boundingBox()).toEqual(before);
});
