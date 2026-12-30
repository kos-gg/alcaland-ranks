import { test, expect } from '@playwright/test';
import { TEST_ACCESS_TOKEN, TEST_REFRESH_TOKEN } from '../../mocks/account';
import { mockOwnViews } from '../../mocks/views';
import { mockLadderBackend } from '../../mocks/ladders';
import { mockDataDragon } from '../../mocks/lol';

import { API, VALID_VIEW_ID } from '../../constants';

test.beforeEach(async ({ page }) => {
  await mockOwnViews(page);
});

test('user can log in and is redirected to the views page', async ({ page }) => {
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({
      json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: TEST_REFRESH_TOKEN },
    }),
  );

  await page.goto('/login');
  await page.getByLabel('Username').fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/wow');
  await expect(page.getByText('Mythic+ ladder tracker')).toBeVisible();
});

test('shows invalid credentials error on wrong password', async ({ page }) => {
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({ status: 401, json: { message: 'Unauthorized' } }),
  );

  await page.goto('/login');
  await page.getByLabel('Username').fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('wrongpassword');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Wrong username or password.')).toBeVisible();
  await expect(page).toHaveURL('/login');
});

test('a visitor who signs in to follow a ladder comes back to it', async ({ page }) => {
  await mockDataDragon(page);
  await mockLadderBackend(page, { game: 'LOL', ladders: [], owner: null });
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({
      json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: TEST_REFRESH_TOKEN },
    }),
  );

  await page.goto(`/lol/${VALID_VIEW_ID}`);
  await page.getByRole('button', { name: 'Follow', exact: true }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('Username').fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(new RegExp(`/lol/${VALID_VIEW_ID}`));
  await page.getByRole('button', { name: 'Follow', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Following' })).toBeEnabled();
});
