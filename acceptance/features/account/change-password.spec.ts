import { test, expect } from '@playwright/test';
import { mockAccount, seedAuth, TEST_ACCESS_TOKEN } from '../../mocks/account';
import { mockViewsInAllGames } from '../../mocks/views';
import { API } from '../../constants';

test.beforeEach(async ({ page }) => {
  await seedAuth(page);
  await mockAccount(page);
  await mockViewsInAllGames(page, {});
  await page.goto('/account');
  await page.getByRole('button', { name: 'Change password' }).click();
});

test('changing the password keeps the user signed in on this device', async ({ page }) => {
  let sent: unknown;
  let signedInWith: string | undefined;
  await page.route(`${API}/credentials/password-change`, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 204 });
  });
  await page.route(`${API}/auth`, (route) => {
    signedInWith = route.request().headers()['authorization'];
    return route.fulfill({
      json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: 'renewed-refresh-token' },
    });
  });

  const dialog = page.getByRole('dialog', { name: 'Change password' });
  await expect(dialog.getByText("You'll be signed out on your other devices.")).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Change password' })).toBeDisabled();
  await dialog.getByLabel('Current password', { exact: true }).fill('ladder2025');
  await dialog.getByLabel('New password', { exact: true }).fill('ladder2026');
  await dialog.getByRole('button', { name: 'Change password' }).click();

  await expect(page.getByText('Password changed')).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/account');
  expect(sent).toEqual({ currentPassword: 'ladder2025', newPassword: 'ladder2026' });
  expect(signedInWith).toBe(`Basic ${Buffer.from('testuser:ladder2026').toString('base64')}`);
  expect(await page.evaluate(() => localStorage.getItem('auth.refreshToken'))).toBe(
    'renewed-refresh-token',
  );
});

test('a rejected change says why and can be sent again', async ({ page }) => {
  const rejectWith = (status: number, code: string) =>
    page.route(`${API}/credentials/password-change`, (route) =>
      route.fulfill({ status, json: { status, code } }),
    );
  const dialog = page.getByRole('dialog', { name: 'Change password' });
  const send = dialog.getByRole('button', { name: 'Change password' });
  await dialog.getByLabel('Current password', { exact: true }).fill('ladder2024');
  await dialog.getByLabel('New password', { exact: true }).fill('ladder');

  await rejectWith(400, 'WRONG_PASSWORD');
  await send.click();
  await expect(dialog.getByText("That isn't your current password.")).toBeVisible();

  await rejectWith(400, 'INVALID_PASSWORD');
  await send.click();
  await expect(dialog.getByText("That password doesn't follow the rules.")).toBeVisible();
  await expect(dialog.getByText('At least 15 characters')).toBeVisible();
  await expect(dialog.getByText("That isn't your current password.")).toHaveCount(0);

  await rejectWith(400, 'COMMON_PASSWORD');
  await send.click();
  await expect(dialog.getByText('That password is too common. Choose another.')).toBeVisible();

  await rejectWith(429, 'TOO_MANY_REQUESTS');
  await send.click();
  await expect(dialog.getByText('Too many attempts. Wait a minute and try again.')).toBeVisible();
  await expect(send).toBeEnabled();
});

test('when signing back in fails, the login says the password was changed', async ({ page }) => {
  await page.route(`${API}/credentials/password-change`, (route) => route.fulfill({ status: 204 }));
  await page.route(`${API}/auth`, (route) => route.abort());

  await page.getByLabel('Current password', { exact: true }).fill('ladder2025');
  await page.getByLabel('New password', { exact: true }).fill('ladder2026');
  await page.getByRole('dialog').getByRole('button', { name: 'Change password' }).click();

  await expect(page).toHaveURL('/login');
  await expect(page.getByText('Password changed. Sign in with the new one.')).toBeVisible();
});

test('whoever forgot their current password can reset it', async ({ page }) => {
  await page.getByRole('link', { name: 'Forgot your password?' }).click();

  await expect(page).toHaveURL('/password-reset');
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
});
