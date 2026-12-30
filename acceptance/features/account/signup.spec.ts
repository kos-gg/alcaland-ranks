import { test, expect } from '@playwright/test';
import { TEST_ACCESS_TOKEN, TEST_REFRESH_TOKEN } from '../../mocks/account';
import { mockOwnViews } from '../../mocks/views';
import { API } from '../../constants';

test.beforeEach(async ({ page }) => {
  await mockOwnViews(page);
});

test('a visitor requests an account from the landing', async ({ page }) => {
  let sent: unknown;
  await page.route(`${API}/registrations`, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 202 });
  });

  await page.goto('/wow');
  await page.getByRole('link', { name: 'Request an account' }).click();
  await expect(page).toHaveURL('/signup');
  await page.getByLabel('Email').fill('jaina@example.com');
  await page.getByRole('button', { name: 'Request account' }).click();

  await expect(page.getByRole('heading', { name: 'Request received' })).toBeVisible();
  await expect(page.getByText('jaina@example.com')).toBeVisible();
  expect(sent).toEqual({ email: 'jaina@example.com' });

  await page.getByRole('link', { name: 'reset your password' }).click();
  await expect(page).toHaveURL('/password-reset');
});

test('a request that is not accepted says why', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Request an account' }).click();
  await page.getByLabel('Email').fill('jaina@example');

  await page.route(`${API}/registrations`, (route) =>
    route.fulfill({ status: 400, json: { status: 400, code: 'INVALID_EMAIL' } }),
  );
  await page.getByRole('button', { name: 'Request account' }).click();
  await expect(page.getByText('Enter a valid email, like name@example.com.')).toBeVisible();

  await page.route(`${API}/registrations`, (route) =>
    route.fulfill({ status: 429, json: { status: 429, code: 'TOO_MANY_REQUESTS' } }),
  );
  await page.getByRole('button', { name: 'Request account' }).click();
  await expect(page.getByText('Too many attempts. Wait a minute and try again.')).toBeVisible();

  await page.route(`${API}/registrations`, (route) =>
    route.fulfill({ status: 503, json: { status: 503, code: 'TOO_MANY_REGISTRATIONS' } }),
  );
  await page.getByRole('button', { name: 'Request account' }).click();
  await expect(
    page.getByText("We aren't taking new requests right now. Try again another day."),
  ).toBeVisible();
  await expect(page.getByLabel('Email')).toHaveValue('jaina@example');
});

test('the link in the email creates the account and signs in', async ({ page }) => {
  let sent: unknown;
  await page.route(`${API}/registrations/completion`, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 201 });
  });
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({ json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: TEST_REFRESH_TOKEN } }),
  );

  await page.goto('/signup/complete#token=yZiEgE-_1');
  await page.getByLabel('Username', { exact: true }).fill('TestUser');
  await page.getByLabel('Password', { exact: true }).fill('contraseña1');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL('/wow');
  await expect(page.getByRole('button', { name: 'Account: testuser' })).toBeVisible();
  expect(sent).toEqual({ token: 'yZiEgE-_1', userName: 'testuser', password: 'contraseña1' });
});

test('the username and password rules open from their info buttons', async ({ page }) => {
  await page.goto('/signup/complete#token=yZiEgE');
  await expect(page.getByText('up to 39 characters')).toBeHidden();
  await expect(page.getByText('a lowercase letter')).toBeHidden();

  await page.getByRole('button', { name: 'Username rules' }).click();
  await expect(page.getByText('up to 39 characters')).toBeVisible();

  await page.getByRole('button', { name: 'Password rules' }).click();
  await expect(page.getByText('a lowercase letter')).toBeVisible();
});

test('a rejected username or password can be corrected and sent again', async ({ page }) => {
  await page.route(`${API}/registrations/completion`, (route) => {
    const { userName, password } = route.request().postDataJSON();
    if (userName === 'eric')
      return route.fulfill({ status: 409, json: { status: 409, code: 'USER_ALREADY_EXISTS' } });
    if (password === 'password' || password.length > 72)
      return route.fulfill({ status: 400, json: { status: 400, code: 'INVALID_PASSWORD' } });
    if (password === 'password123')
      return route.fulfill({ status: 400, json: { status: 400, code: 'COMMON_PASSWORD' } });
    return route.fulfill({ status: 201 });
  });
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({ json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: TEST_REFRESH_TOKEN } }),
  );

  await page.goto('/signup/complete#token=yZiEgE');
  await page.getByLabel('Username', { exact: true }).fill('eric');
  await page.getByLabel('Password', { exact: true }).fill('password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('That username is taken. Choose another.')).toBeVisible();

  await page.getByLabel('Username', { exact: true }).fill('testuser');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText("That password doesn't follow the rules.")).toBeVisible();
  await expect(page.getByText('a lowercase letter')).toBeVisible();

  await page.getByLabel('Password', { exact: true }).fill('horse123'.repeat(10));
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('That password is too long. Use a shorter one.')).toBeVisible();

  await page.getByLabel('Password', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('That password is too common. Choose another.')).toBeVisible();

  await page.getByLabel('Password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL('/wow');
});

test('a link that no longer works offers to request another account', async ({ page }) => {
  await page.route(`${API}/registrations/completion`, (route) =>
    route.fulfill({ status: 404, json: { status: 404, code: 'REGISTRATION_LINK_NOT_VALID' } }),
  );

  await page.goto('/signup/complete#token=used');
  await page.getByLabel('Username', { exact: true }).fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('heading', { name: "This link doesn't work" })).toBeVisible();
  await page.getByRole('link', { name: 'Request an account' }).click();
  await expect(page).toHaveURL('/signup');
});

test('a link without its token does not work', async ({ page }) => {
  await page.goto('/signup/complete');

  await expect(page.getByRole('heading', { name: "This link doesn't work" })).toBeVisible();
});

test('an email that already has an account is sent to sign in', async ({ page }) => {
  await page.route(`${API}/registrations/completion`, (route) =>
    route.fulfill({ status: 409, json: { status: 409, code: 'EMAIL_ALREADY_REGISTERED' } }),
  );

  await page.goto('/signup/complete#token=yZiEgE');
  await page.getByLabel('Username', { exact: true }).fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('heading', { name: 'You already have an account' })).toBeVisible();
  await page.getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/login');
});

test('when signing in fails after creating the account, the login says it exists', async ({
  page,
}) => {
  await page.route(`${API}/registrations/completion`, (route) => route.fulfill({ status: 201 }));
  await page.route(`${API}/auth`, (route) => route.abort());

  await page.goto('/signup/complete#token=yZiEgE');
  await page.getByLabel('Username', { exact: true }).fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('horse123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL('/login');
  await expect(page.getByText('Account created. Sign in to start.')).toBeVisible();
  await expect(page.getByLabel('Username')).toHaveValue('testuser');
});
