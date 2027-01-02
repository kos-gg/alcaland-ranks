import { test, expect, Page, Route } from '@playwright/test';
import { FoundCharacter } from '@/games/wow/retail/api/character-api';
import { seedAuth } from '../../mocks/account';
import { makeSimpleView, mockOwnViews } from '../../mocks/views';
import { mockCharacter, mockStaticData } from '../../mocks/wow';
import { API } from '../../constants';

const THRALL = { name: 'thrall', region: 'eu', realm: 'tarren-mill' };

const synced = (minutesAgo: number, score = 3000) => ({
  data: { ...mockCharacter, name: 'thrall', class: 'Shaman', spec: 'Enhancement', score },
  lastSyncedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
});

const problem = (status: number, code: string) => ({
  status,
  contentType: 'application/problem+json',
  json: { status, code },
});

async function mockSearch(page: Page, records: FoundCharacter[]) {
  const searches: string[] = [];
  await page.route(`${API}/entities/search?*`, (route) => {
    searches.push(new URL(route.request().url()).searchParams.get('name')!);
    return route.fulfill({ json: { records } });
  });
  return searches;
}

const search = (page: Page) => page.getByRole('combobox', { name: 'Look up a character' });

test.describe('WoW character search', () => {
  test.beforeEach(async ({ page }) => {
    await mockStaticData(page);
  });

  test('searches once typing pauses, from two letters on', async ({ page }) => {
    const searches = await mockSearch(page, [THRALL]);
    await page.goto('/wow');

    await search(page).pressSequentially('t');
    await page.waitForTimeout(500);
    expect(searches).toEqual([]);

    await search(page).pressSequentially('hral', { delay: 30 });

    await expect(page.getByRole('option', { name: 'Thrall Tarren Mill EU' })).toBeVisible();
    expect(searches).toEqual(['thral']);
  });

  test('shows the class and score of the characters that have them', async ({ page }) => {
    let opened = '';
    await mockSearch(page, [
      { ...THRALL, summary: { class: 'Shaman', score: 3000.5 } },
      { ...THRALL, name: 'thralla', summary: { class: 'Death Knight', score: 0 } },
      { ...THRALL, name: 'thrallo', summary: null },
      { ...THRALL, name: 'thrallus' },
    ]);
    await page.route(`${API}/entities/data?*`, (route) => {
      opened = new URL(route.request().url()).search;
      return route.fulfill({ json: synced(5) });
    });
    await page.goto('/wow');

    await search(page).fill('thrall');
    const option = (name: string) => page.getByRole('option', { name, exact: true });
    await expect(option('Shaman Thrall +3,000.5 Tarren Mill EU')).toBeVisible();
    await expect(option('Death Knight Thralla Tarren Mill EU')).toBeVisible();
    await expect(option('Thrallus Tarren Mill EU')).toBeVisible();
    await option('Thrallo Tarren Mill EU').click();

    await expect(page.getByRole('dialog', { name: 'Thrall' })).toBeVisible();
    expect(opened).toBe('?game=wow&name=thrallo&region=eu&realm=tarren-mill');
  });

  test('opens a character with recent data, without updating it', async ({ page }) => {
    let syncs = 0;
    await mockSearch(page, [THRALL]);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill({ json: synced(5) }));
    await page.route(`${API}/entities/sync`, (route) => {
      syncs++;
      return route.fulfill({ json: synced(0) });
    });
    await page.goto('/wow');

    await search(page).fill('thrall');
    await expect(page.getByRole('option', { name: 'Thrall Tarren Mill EU' })).toBeVisible();
    await page.keyboard.press('Enter');

    const popup = page.getByRole('dialog', { name: 'Thrall' });
    await expect(popup.getByText('Updated 5 minutes ago')).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Update' })).toBeDisabled();
    await expect(popup.getByText('Enhancement Shaman')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(search(page)).toBeFocused();
    await expect(search(page)).toHaveValue('Thrall-Tarren Mill-EU');
    expect(syncs).toBe(0);
  });

  test('shows old data first, then updates it', async ({ page }) => {
    let finishSync = () => {};
    const syncFinished = new Promise<void>((resolve) => (finishSync = resolve));
    let sent: unknown;
    await mockSearch(page, [THRALL]);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill({ json: synced(60) }));
    await page.route(`${API}/entities/sync`, async (route) => {
      sent = route.request().postDataJSON();
      await syncFinished;
      await route.fulfill({ json: synced(0, 3123) });
    });
    await page.goto('/wow');

    await search(page).fill('thrall');
    await page.getByRole('option', { name: 'Thrall Tarren Mill EU' }).click();

    const popup = page.getByRole('dialog', { name: 'Thrall' });
    await expect(popup.getByRole('status')).toHaveText('Updated about 1 hour ago · Updating…');
    await expect(popup.getByRole('definition').getByText('3,000')).toBeVisible();

    finishSync();
    await expect(popup.getByRole('status')).toHaveText('Updated just now');
    await expect(popup.getByRole('definition').getByText('3,123')).toBeVisible();
    expect(sent).toEqual({ game: 'WOW', entity: { type: 'wow', ...THRALL } });
  });

  test('keeps the old data when updating it fails', async ({ page }) => {
    await mockSearch(page, [THRALL]);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill({ json: synced(60) }));
    await page.route(`${API}/entities/sync`, (route) =>
      route.fulfill(problem(503, 'THIRD_PARTY_UNAVAILABLE')),
    );
    await page.goto('/wow');

    await search(page).fill('thrall');
    await page.getByRole('option', { name: 'Thrall Tarren Mill EU' }).click();

    const popup = page.getByRole('dialog', { name: 'Thrall' });
    await expect(popup.getByRole('status')).toContainText("Couldn't update the character");
    await expect(popup.getByRole('definition').getByText('3,000')).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Update' })).toBeEnabled();
  });

  test('asks for a missing character by adding its realm', async ({ page }) => {
    let answer: Parameters<Route['fulfill']>[0] = problem(404, 'NOT_FOUND');
    let sent: unknown;
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill(answer);
    });
    await page.goto('/wow');

    await search(page).fill('Thrall');
    await expect(page.getByText('No characters found')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(search(page)).toHaveValue('Thrall-');

    await page.keyboard.type('tarren');
    await expect(page.getByRole('option')).toHaveText(['ThrallTarren MillEU']);
    await page.keyboard.press('Enter');

    const popup = page.getByRole('dialog', { name: 'Thrall' });
    await expect(page.getByRole('alert')).toHaveText(
      'Character not found. Check the name, realm and region.',
    );
    await expect(popup).toBeHidden();
    await expect(search(page)).toBeFocused();
    await expect(search(page)).toHaveValue('Thrall-Tarren Mill-EU');

    answer = { json: synced(0) };
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(popup.getByText('Updated just now')).toBeVisible();
    expect(sent).toEqual({
      game: 'WOW',
      entity: { type: 'wow', name: 'Thrall', region: 'eu', realm: 'tarren-mill' },
    });
  });

  test('finishes the realm and the region with Tab', async ({ page }) => {
    let sent: unknown;
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: synced(0) });
    });
    await page.goto('/wow');

    await search(page).pressSequentially('thrall-s');
    await page.keyboard.press('Tab');
    await expect(search(page)).toHaveValue('thrall-sanguino');
    await page.keyboard.press('Tab');
    await expect(search(page)).not.toBeFocused();

    await search(page).fill('thrall-zulj');
    await page.keyboard.press('Enter');
    await expect(search(page)).toHaveValue('thrall-zuljin-');
    await page.keyboard.type('n');
    await page.keyboard.press('Tab');
    await expect(search(page)).toHaveValue('thrall-zuljin-na');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('dialog', { name: 'Thrall' })).toBeVisible();
    expect(sent).toEqual({
      game: 'WOW',
      entity: { type: 'wow', name: 'thrall', region: 'us', realm: 'zuljin' },
    });
  });

  test('loads in the search bar, and opens the popup once there is data', async ({ page }) => {
    let finishSync = () => {};
    const syncFinished = new Promise<void>((resolve) => (finishSync = resolve));
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, async (route) => {
      await syncFinished;
      await route.fulfill({ json: synced(0) });
    });
    await page.goto('/wow');

    await search(page).fill('thrall-tarren');
    await page.getByRole('option').click();

    const hint = page.getByText('This can take a few seconds');
    await expect(hint).toHaveCSS('opacity', '0');
    await page.getByRole('status').filter({ has: hint }).hover();
    await expect(hint).toHaveCSS('opacity', '1');
    await expect(page.getByRole('dialog')).toBeHidden();

    finishSync();
    await expect(page.getByRole('dialog', { name: 'Thrall' })).toBeVisible();
  });

  test('typing something else drops the character that was loading', async ({ page }) => {
    let finishSync = () => {};
    const syncFinished = new Promise<void>((resolve) => (finishSync = resolve));
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, async (route) => {
      await syncFinished;
      await route.fulfill({ json: synced(0) });
    });
    await page.goto('/wow');

    await search(page).fill('thrall-tarren');
    const syncRequest = page.waitForRequest(`${API}/entities/sync`);
    await page.getByRole('option').click();
    await syncRequest;
    await search(page).fill('jaina');
    await expect(page.getByText('This can take a few seconds')).toBeHidden();

    const syncResponse = page.waitForResponse(`${API}/entities/sync`);
    finishSync();
    await syncResponse;
    await page.waitForTimeout(300);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('can still ask for a character when the search fails', async ({ page }) => {
    await page.route(`${API}/entities/search?*`, (route) =>
      route.fulfill(problem(429, 'TOO_MANY_REQUESTS')),
    );
    await page.goto('/wow');

    await search(page).fill('thrall');
    await expect(page.getByText("The search isn't working right now")).toBeVisible();
    await page.getByRole('option', { name: /Not listed/ }).click();

    await expect(search(page)).toHaveValue('thrall-');
    await expect(page.getByRole('option')).toHaveCount(0);
    await page.keyboard.type('t');
    await expect(page.getByRole('option')).toHaveCount(3);
  });

  test('a mouse left still over the list does not change what Enter picks', async ({ page }) => {
    await mockSearch(page, [THRALL]);
    await page.goto('/wow');

    await search(page).fill('thrall');
    await expect(page.getByRole('option', { name: 'Thrall Tarren Mill EU' })).toBeVisible();
    await page.getByRole('option', { name: /Not listed/ }).click();
    await page.keyboard.type('t');
    const options = page.getByRole('option');
    await expect(options).toHaveCount(3);
    await page.waitForTimeout(300);
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');

    await options.last().hover({ position: { x: 20, y: 10 } });
    await expect(options.last()).toHaveAttribute('aria-selected', 'true');
  });

  test('is not in the bar of a game without it', async ({ page }) => {
    await page.goto('/wow');
    await expect(search(page)).toBeVisible();

    await page.goto('/wow-classic');
    await expect(page.getByRole('link', { name: 'Alcaland Ranks' })).toBeVisible();
    await expect(search(page)).toBeHidden();
  });

  test('is there signed in too, and fits a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 700 });
    await seedAuth(page);
    await mockOwnViews(page, [makeSimpleView('view-1', 'My Ladder')]);
    await mockSearch(page, [THRALL]);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill({ json: synced(5) }));
    await page.goto('/wow');

    await expect(page.getByText('My Ladder')).toBeVisible();
    await search(page).fill('thrall');
    await page.getByRole('option', { name: 'Thrall Tarren Mill EU' }).click();

    const popup = page.getByRole('dialog', { name: 'Thrall' });
    await expect(popup.getByRole('table')).toBeVisible();
    expect(await popup.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const rankings = popup.locator('.table-scroll');
    expect(await rankings.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});
