import { test, expect } from '@playwright/test';
import { seedAuth } from '../../mocks/account';
import { makeSimpleView, mockOwnViews } from '../../mocks/views';
import { mockStaticData } from '../../mocks/wow';
import { API, VALID_VIEW_ID } from '../../constants';

test.describe('unauthenticated', () => {
  test.beforeEach(async ({ page }) => {
    await mockStaticData(page);
    await mockOwnViews(page);
  });

  test('tells the visitor what the site does, with an example ladder', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mythic+ ladders for your group' })).toBeVisible();
    await expect(page.getByRole('figure', { name: 'Alcaland Pushers' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
  });

  test('gives a glimpse of the rankings and the dungeons', async ({ page }) => {
    await page.goto('/');
    const peeks = page.getByRole('region', { name: 'Every key, every ranking' });
    await expect(peeks.getByText('of all players this season')).toBeVisible();
    await expect(peeks.getByRole('table')).toBeVisible();
    await expect(peeks.getByRole('heading', { name: 'Murder Row' })).toBeVisible();
  });

  test("the glimpse's dungeon runs are to look at only: they open nothing", async ({ page }) => {
    await page.goto('/');
    const peeks = page.getByRole('region', { name: 'Every key, every ranking' });
    await peeks.getByText('Velkan').click();
    await expect(peeks.getByText('Run details are currently unavailable.')).toHaveCount(0);
  });

  test('shows the current season name from the API', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Midnight Season 1')).toBeVisible();
  });

  test('sends the visitor to login to create a ladder', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in to create a ladder' }).click();
    await expect(page).toHaveURL('/login');
  });
});

test.describe('authenticated', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, [makeSimpleView(VALID_VIEW_ID, 'My Ladder')]);
  });

  test('navigates to view detail when clicking a view', async ({ page }) => {
    await page.route(`${API}/views/${VALID_VIEW_ID}/**`, (route) =>
      route.fulfill({ json: { data: [], viewName: 'My Ladder' } }),
    );

    await page.goto('/');
    await page.getByText('My Ladder').click();
    await expect(page).toHaveURL(`/wow/${VALID_VIEW_ID}/my-ladder`);
  });
});
