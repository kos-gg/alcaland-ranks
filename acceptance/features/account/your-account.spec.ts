import { test, expect } from '@playwright/test';
import { mockAccount, seedAuth, TEST_ACCESS_TOKEN } from '../../mocks/account';
import { makeSimpleView, mockOwnViews, mockViewsInAllGames } from '../../mocks/views';
import { mockStaticData } from '../../mocks/wow';
import { API } from '../../constants';

test('someone opens their account from the menu and sees their email and ladders', async ({
  page,
}) => {
  await seedAuth(page);
  await mockStaticData(page);
  await mockOwnViews(page);
  await mockAccount(page);
  await mockViewsInAllGames(page, {
    own: [
      makeSimpleView('aaaaaaaa', 'Main push'),
      makeSimpleView('bbbbbbbb', 'Alts'),
      makeSimpleView('cccccccc', 'Flex queue', ['testuser'], 'LOL'),
    ],
    followed: [makeSimpleView('dddddddd', 'Skull', ['thrall'], 'WOW_CLASSIC')],
  });

  await page.goto('/wow');
  await page.getByRole('button', { name: 'Account: testuser' }).click();
  await page.getByRole('menuitem', { name: 'Your account' }).click();

  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('heading', { name: 'testuser' })).toBeVisible();
  await expect(page.getByText('jaina@example.com')).toBeVisible();
  await expect(page.getByText('You can own up to 2 in each game.')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Retail Main push Alts 2 of 2 0' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Forever 0 of 2 0' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Classic 0 of 2 1' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'League of Legends Flex queue 1 of 2 0' })).toBeVisible();

  await page.getByRole('table').getByRole('link', { name: 'Retail' }).click();
  await expect(page).toHaveURL('/wow');
});

test('someone opens one of their ladders from their account', async ({ page }) => {
  await seedAuth(page);
  await mockAccount(page);
  await mockViewsInAllGames(page, { own: [makeSimpleView('aaaaaaaa', 'Main push')] });

  await page.goto('/account');
  await page.getByRole('link', { name: 'Main push' }).click();

  await expect(page).toHaveURL('/wow/aaaaaaaa/main-push');
});

test('an older account with no email says how to recover it', async ({ page }) => {
  await seedAuth(page);
  await mockAccount(page, { email: null });
  await mockViewsInAllGames(page, {});

  await page.goto('/account');

  await expect(page.getByText('No email')).toBeVisible();
  await expect(
    page.getByText('If you forget your password, ask an admin to change it.'),
  ).toBeVisible();
});

test('an admin has no limit, and only their own ladders are counted', async ({ page }) => {
  await seedAuth(page);
  await mockAccount(page, { roles: ['ADMIN'] });
  await mockViewsInAllGames(page, {
    own: [
      makeSimpleView('aaaaaaaa', 'Mine'),
      makeSimpleView('bbbbbbbb', 'Also mine'),
      makeSimpleView('cccccccc', 'And mine'),
      makeSimpleView('dddddddd', "Someone else's", ['thrall']),
    ],
  });

  await page.goto('/account');

  await expect(page.getByRole('row', { name: 'Retail Mine Also mine And mine 3 0' })).toBeVisible();
  await expect(page.getByText('You can own up to')).toHaveCount(0);
});

test('what fails to load says so, and the rest still shows', async ({ page }) => {
  await seedAuth(page);
  await mockAccount(page);
  await page.route(`${API}/views`, (route) => route.fulfill({ status: 500 }));
  await page.route(`${API}/views?followed=true`, (route) => route.fulfill({ status: 500 }));

  await page.goto('/account');

  await expect(
    page.getByText("Couldn't load your ladders. Reload the page to try again."),
  ).toBeVisible();
  await expect(page.getByText('jaina@example.com')).toBeVisible();
});

test('ladders still show when the account fails to load', async ({ page }) => {
  await seedAuth(page);
  await page.route(`${API}/credentials/testuser`, (route) => route.fulfill({ status: 500 }));
  await mockViewsInAllGames(page, { own: [makeSimpleView('aaaaaaaa', 'Main push')] });

  await page.goto('/account');

  await expect(
    page.getByText("Couldn't load your email. Reload the page to try again."),
  ).toBeVisible();
  await expect(page.getByRole('row', { name: 'Retail Main push 1 0' })).toBeVisible();
});

test('ladders wait for their limit, so the numbers never change', async ({ page }) => {
  let answerAccount = () => {};
  const accountReady = new Promise<void>((resolve) => (answerAccount = resolve));
  await seedAuth(page);
  await page.route(`${API}/credentials/testuser`, async (route) => {
    await accountReady;
    await route.fulfill({ json: { userName: 'testuser', roles: ['USER'], email: null } });
  });
  await mockViewsInAllGames(page, { own: [makeSimpleView('aaaaaaaa', 'Main push')] });

  const laddersLoaded = Promise.all([
    page.waitForResponse(`${API}/views`),
    page.waitForResponse(`${API}/views?followed=true`),
  ]);
  await page.goto('/account');
  await laddersLoaded;
  await page.waitForTimeout(300);
  await expect(page.getByRole('table')).toHaveCount(0);

  answerAccount();
  await expect(page.getByRole('row', { name: 'Retail Main push 1 of 2 0' })).toBeVisible();
});

test('a signed-out visitor signs in first, and lands on their account', async ({ page }) => {
  await mockAccount(page);
  await mockViewsInAllGames(page, {});
  await page.route(`${API}/auth`, (route) =>
    route.fulfill({ json: { accessToken: TEST_ACCESS_TOKEN, refreshToken: 'refresh' } }),
  );

  await page.goto('/account');
  await expect(page).toHaveURL('/login');
  await page.getByLabel('Username').fill('testuser');
  await page.getByLabel('Password', { exact: true }).fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('heading', { name: 'testuser' })).toBeVisible();
});

test('signing out from the account goes back to the game they came from', async ({ page }) => {
  await seedAuth(page);
  await mockOwnViews(page, [], 'lol');
  await mockAccount(page);
  await mockViewsInAllGames(page, {});
  await page.route(`${API}/auth`, (route) => route.fulfill({ status: 200 }));

  await page.goto('/lol');
  await page.getByRole('button', { name: 'Account: testuser' }).click();
  await page.getByRole('menuitem', { name: 'Your account' }).click();
  await expect(page.getByRole('heading', { name: 'testuser' })).toBeVisible();

  await page.getByRole('button', { name: 'Account: testuser' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();

  await expect(page).toHaveURL('/lol');
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
});
