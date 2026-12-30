import { test, expect } from '@playwright/test';
import { seedAuth } from '../../mocks/account';
import { mockOwnViews } from '../../mocks/views';
import { API } from '../../constants';

test.beforeEach(async ({ page }) => {
  await mockOwnViews(page);
});

test('whoever forgot their password asks for a link from the login', async ({ page }) => {
  let sent: unknown;
  await page.route(`${API}/credentials/password-reset`, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 202 });
  });

  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page).toHaveURL('/password-reset');
  await page.getByLabel('Email').fill('jaina@example.com');
  await page.getByRole('button', { name: 'Send link' }).click();

  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await expect(page.getByText("If there's an account with jaina@example.com")).toBeVisible();
  expect(sent).toEqual({ email: 'jaina@example.com' });

  await page.getByRole('button', { name: 'Use another one' }).click();
  await expect(page.getByLabel('Email')).toHaveValue('jaina@example.com');
});

test('another link can be asked for after 15 minutes', async ({ page }) => {
  let requests = 0;
  await page.route(`${API}/credentials/password-reset`, (route) => {
    requests += 1;
    return route.fulfill({ status: 202 });
  });

  await page.clock.install();
  await page.goto('/password-reset');
  await page.getByLabel('Email').fill('jaina@example.com');
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(page.getByRole('button', { name: /Get another link in 1[45]:/ })).toBeDisabled();

  await page.clock.fastForward('15:00');
  await page.getByRole('button', { name: 'Get another link', exact: true }).click();

  await expect(page.getByText('If a new email arrives, use the link in that one.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Get another link in 1[45]:/ })).toBeDisabled();
  expect(requests).toBe(2);
});

test('a request that fails says why and can be sent again', async ({ page }) => {
  await page.goto('/password-reset');
  await page.getByLabel('Email').fill('jaina@example.com');

  await page.route(`${API}/credentials/password-reset`, (route) =>
    route.fulfill({ status: 429, json: { status: 429, code: 'TOO_MANY_REQUESTS' } }),
  );
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(page.getByText('Too many attempts. Wait a minute and try again.')).toBeVisible();

  await page.route(`${API}/credentials/password-reset`, (route) => route.abort());
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(page.getByText('Unable to connect to the server. Try again later.')).toBeVisible();

  await page.route(`${API}/credentials/password-reset`, (route) => route.fulfill({ status: 202 }));
  await page.getByRole('button', { name: 'Send link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
});

test('the link in the email changes the password and signs out', async ({ page }) => {
  await seedAuth(page);
  let sent: unknown;
  await page.route(`${API}/credentials/password-reset/completion`, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 204 });
  });

  await page.goto('/password-reset/complete#token=yZiEgE-_1');
  await page.getByLabel('New password', { exact: true }).fill('contraseña1');
  await page.getByRole('button', { name: 'Change password' }).click();

  await expect(page).toHaveURL('/login');
  await expect(page.getByText('Password changed. Sign in with the new one.')).toBeVisible();
  expect(sent).toEqual({ token: 'yZiEgE-_1', password: 'contraseña1' });
  expect(await page.evaluate(() => localStorage.getItem('auth.refreshToken'))).toBeNull();
});

test('a rejected password can be corrected and sent again', async ({ page }) => {
  await page.route(`${API}/credentials/password-reset/completion`, (route) => {
    const { password } = route.request().postDataJSON();
    if (password === 'password')
      return route.fulfill({ status: 400, json: { status: 400, code: 'INVALID_PASSWORD' } });
    if (password === 'password123')
      return route.fulfill({ status: 400, json: { status: 400, code: 'COMMON_PASSWORD' } });
    return route.fulfill({ status: 204 });
  });

  await page.goto('/password-reset/complete#token=yZiEgE');
  await page.getByLabel('New password', { exact: true }).fill('password');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText("That password doesn't follow the rules.")).toBeVisible();
  await expect(page.getByText('a lowercase letter')).toBeVisible();

  await page.getByLabel('New password', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText('That password is too common. Choose another.')).toBeVisible();

  await page.getByLabel('New password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page).toHaveURL('/login');
});

test('a reset link that no longer works offers another', async ({ page }) => {
  await page.route(`${API}/credentials/password-reset/completion`, (route) =>
    route.fulfill({ status: 404, json: { status: 404, code: 'PASSWORD_RESET_LINK_NOT_VALID' } }),
  );

  await page.goto('/password-reset/complete#token=used');
  await page.getByLabel('New password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Change password' }).click();

  await expect(page.getByRole('heading', { name: "This link doesn't work" })).toBeVisible();
  await page.getByRole('link', { name: 'Get another link' }).click();
  await expect(page).toHaveURL('/password-reset');
});

test('a reset link without its token does not work', async ({ page }) => {
  await page.goto('/password-reset/complete');

  await expect(page.getByRole('heading', { name: "This link doesn't work" })).toBeVisible();
});
