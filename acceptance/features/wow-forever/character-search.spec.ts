import { test, expect, Page } from '@playwright/test';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types';
import { FoundCharacter } from '@/games/wow/forever/api/character-api';
import { seedAuth } from '../../mocks/account';
import { makeSimpleView, mockOwnViews } from '../../mocks/views';
import { ARCANE, BRAWLERS_HOOD, foreverCharacter, mockWowhead } from '../../mocks/wow-forever';
import { API } from '../../constants';

const SANXEI = { name: 'sanxei', surname: 'tarde', region: 'eu' };

const synced = (minutesAgo: number, overrides: Partial<ForeverCharacter> = {}) => {
  const { alias: _, ...data } = foreverCharacter('Sanxei', 'Tarde', 22, overrides);
  return { data, lastSyncedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString() };
};

const problem = (status: number, code: string) => ({
  status,
  contentType: 'application/problem+json',
  json: { status, code },
});

async function mockSearch(page: Page, records: FoundCharacter[]) {
  const searches: string[] = [];
  await page.route(`${API}/entities/search?*`, (route) => {
    const params = new URL(route.request().url()).searchParams;
    searches.push(`${params.get('game')}: ${params.get('name')}`);
    return route.fulfill({ json: { records } });
  });
  return searches;
}

const search = (page: Page) => page.getByRole('combobox', { name: 'Look up a character' });

test.describe('WoW Forever character search', () => {
  test.beforeEach(async ({ page }) => {
    await mockWowhead(page);
  });

  test('searches by name and surname, from two letters on', async ({ page }) => {
    const searches = await mockSearch(page, [SANXEI]);
    await page.goto('/wow-forever');

    await search(page).pressSequentially('s');
    await page.waitForTimeout(500);
    expect(searches).toEqual([]);

    await search(page).fill('  Sanxei   ta ');

    await expect(page.getByRole('option')).toHaveText([
      'Sanxei TardeEU',
      'EU',
      'NA',
      'KR',
      'TW',
    ]);
    await expect(page.getByRole('group', { name: 'Sanxei Ta' })).toBeVisible();
    expect(searches).toEqual(['wow_forever: sanxei ta']);
  });

  test('shows the class, level and ruleset of the characters that have them', async ({ page }) => {
    let opened = '';
    await mockSearch(page, [
      { ...SANXEI, summary: { characterClass: 'Mage', level: 59, ruleset: 'PvP' } },
      { ...SANXEI, name: 'sanxeia', summary: null },
      { ...SANXEI, name: 'sanxeio' },
    ]);
    await page.route(`${API}/entities/data?*`, (route) => {
      opened = new URL(route.request().url()).search;
      return route.fulfill({ json: synced(5) });
    });
    await page.goto('/wow-forever');

    await search(page).fill('sanxei');
    const option = (name: string) => page.getByRole('option', { name, exact: true });
    await expect(option('Mage Sanxei Tarde Lvl 59 PvP EU')).toBeVisible();
    await expect(option('Sanxeio Tarde EU')).toBeVisible();
    await option('Sanxeia Tarde EU').click();

    await expect(page.getByRole('dialog', { name: 'Sanxei Tarde' })).toBeVisible();
    expect(opened).toBe('?game=wow_forever&name=sanxeia&surname=tarde&region=eu');
  });

  test('opens a character with recent data, without updating it', async ({ page }) => {
    let syncs = 0;
    await mockSearch(page, [SANXEI]);
    await page.route(`${API}/entities/data?*`, (route) =>
      route.fulfill({
        json: synced(5, {
          characterClass: 'Mage',
          items: [BRAWLERS_HOOD],
          talentGroups: [{ active: true, specializations: [ARCANE] }],
        }),
      }),
    );
    await page.route(`${API}/entities/sync`, (route) => {
      syncs++;
      return route.fulfill({ json: synced(0) });
    });
    await page.goto('/wow-forever');

    await search(page).fill('san');
    await expect(page.getByRole('option', { name: 'Sanxei Tarde EU' })).toBeVisible();
    await page.keyboard.press('Enter');

    const popup = page.getByRole('dialog', { name: 'Sanxei Tarde' });
    await expect(popup.getByText('Updated 5 minutes ago')).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Update' })).toBeDisabled();
    await expect(popup.getByRole('region', { name: 'Talents of Sanxei Tarde' })).toBeVisible();

    await popup.getByRole('button', { name: "Brawler's Leather Hood" }).hover();
    const tooltipName = page.locator('.game-tooltip').getByText("Brawler's Leather Hood");
    await expect(tooltipName).toBeVisible();
    const isOnTop = await tooltipName.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const popper = el.closest<HTMLElement>('[data-radix-popper-content-wrapper]')!;
      const dialog = document.querySelector('[role="dialog"].character-popup')!;
      return (
        Number(getComputedStyle(popper).zIndex) >= Number(getComputedStyle(dialog).zIndex) &&
        popper.contains(document.elementFromPoint(x + width / 2, y + height / 2))
      );
    });
    expect(isOnTop).toBe(true);

    await popup.getByRole('button', { name: 'Close' }).click();
    await expect(popup).toBeHidden();
    await expect(search(page)).toBeFocused();
    await expect(search(page)).toHaveValue('Sanxei Tarde-EU');
    expect(syncs).toBe(0);
  });

  test('shows old data first, and keeps it when updating fails', async ({ page }) => {
    let failSync = () => {};
    const syncFailed = new Promise<void>((resolve) => (failSync = resolve));
    await mockSearch(page, [SANXEI]);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill({ json: synced(60) }));
    await page.route(`${API}/entities/sync`, async (route) => {
      await syncFailed;
      await route.fulfill(problem(503, 'THIRD_PARTY_UNAVAILABLE'));
    });
    await page.goto('/wow-forever');

    await search(page).fill('sanxei');
    await page.getByRole('option', { name: 'Sanxei Tarde EU' }).click();

    const popup = page.getByRole('dialog', { name: 'Sanxei Tarde' });
    await expect(popup.getByRole('status').first()).toHaveText(
      'Updated about 1 hour ago · Updating…',
    );

    failSync();
    await expect(popup.getByRole('status').first()).toContainText("Couldn't update the character");
    await expect(popup.getByRole('definition').getByText('22', { exact: true })).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Update' })).toBeEnabled();
  });

  test('looks up a missing character in the region the person picks', async ({ page }) => {
    const sent: unknown[] = [];
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill(
        sent.length === 1 ? problem(404, 'NOT_FOUND') : { json: synced(0, { region: 'us' }) },
      );
    });
    await page.goto('/wow-forever');

    await search(page).fill('sanxei');
    await expect(page.getByText('No saved characters with that name')).toBeVisible();
    await page.getByRole('option', { name: 'Not listed?' }).click();
    await expect(search(page)).toHaveValue('Sanxei ');
    await expect(search(page)).toBeFocused();

    await page.keyboard.type('tarde');
    await expect(page.getByRole('group', { name: 'Sanxei tarde' })).toBeVisible();
    await expect(page.getByRole('option')).toHaveText(['EU', 'NA', 'KR', 'TW']);
    await expect(page.getByText('No saved characters')).toBeHidden();
    await expect(page.getByRole('option', { selected: true })).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(search(page)).toHaveValue('Sanxei Tarde-EU');
    await expect(page.getByRole('option', { selected: true })).toHaveText('EU');
    expect(sent).toEqual([]);

    await page.keyboard.press('Enter');
    await expect(page.getByRole('alert')).toHaveText(
      'Character not found. Check the name, surname and region.',
    );
    await expect(page.getByRole('button', { name: 'Try again' })).toBeHidden();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(search(page)).toHaveValue('Sanxei Tarde-NA');
    await page.keyboard.press('Enter');
    const popup = page.getByRole('dialog', { name: 'Sanxei Tarde' });
    await expect(popup.getByText('Updated just now')).toBeVisible();
    const entity = { type: 'wow_forever', name: 'Sanxei', surname: 'Tarde' };
    expect(sent).toEqual([
      { game: 'WOW_FOREVER', entity: { ...entity, region: 'eu' } },
      { game: 'WOW_FOREVER', entity: { ...entity, region: 'us' } },
    ]);
  });

  test('keeps the picked region when the matches arrive', async ({ page }) => {
    let finishSearch = () => {};
    const searchFinished = new Promise<void>((resolve) => (finishSearch = resolve));
    await page.route(`${API}/entities/search?*`, async (route) => {
      await searchFinished;
      await route.fulfill({ json: { records: [SANXEI] } });
    });
    await page.goto('/wow-forever');

    await search(page).fill('sanxei ta');
    await expect(page.getByRole('option')).toHaveCount(4);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    finishSearch();

    await expect(page.getByRole('option')).toHaveCount(5);
    await expect(page.getByRole('option', { selected: true })).toHaveText('NA');
  });

  test('can still look up a character when the search fails', async ({ page }) => {
    await page.route(`${API}/entities/search?*`, (route) =>
      route.fulfill(problem(429, 'TOO_MANY_REQUESTS')),
    );
    await page.goto('/wow-forever');

    await search(page).fill('sanxei');
    await expect(page.getByText("The search isn't working right now")).toBeVisible();

    await search(page).fill('sanxei tarde');
    await expect(page.getByRole('option')).toHaveCount(4);
  });

  test('moves through the regions with Tab, or takes the one typed', async ({ page }) => {
    let sent: unknown;
    await mockSearch(page, []);
    await page.route(`${API}/entities/data?*`, (route) => route.fulfill(problem(404, 'NOT_FOUND')));
    await page.route(`${API}/entities/sync`, (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: synced(0, { region: 'us' }) });
    });
    await page.goto('/wow-forever');

    await search(page).fill('sanxei tarde');
    for (const region of ['EU', 'NA', 'KR', 'TW', 'EU']) {
      await page.keyboard.press('Tab');
      await expect(search(page)).toHaveValue(`Sanxei Tarde-${region}`);
      await expect(page.getByRole('option', { selected: true })).toHaveText(region);
    }
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(search(page)).not.toBeFocused();

    await search(page).fill('sanxei tarde-na');
    await expect(page.getByRole('option', { selected: true })).toHaveText('NA');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('dialog', { name: 'Sanxei Tarde' })).toBeVisible();
    expect(sent).toEqual({
      game: 'WOW_FOREVER',
      entity: { type: 'wow_forever', name: 'sanxei', surname: 'tarde', region: 'us' },
    });
  });

  test('never shows the characters of Retail', async ({ page }) => {
    await page.route(`${API}/entities/search?*`, (route) => {
      const isForever = route.request().url().includes('game=wow_forever');
      const retail = { name: 'santhrall', realm: 'tarren-mill', region: 'eu' };
      return route.fulfill({ json: { records: [isForever ? SANXEI : retail] } });
    });
    await page.goto('/wow');
    await search(page).fill('san');
    await expect(page.getByRole('option', { name: 'Santhrall' })).toBeVisible();

    await page.getByRole('link', { name: 'Forever' }).click();
    await expect(search(page)).toHaveValue('');
    await search(page).fill('san');

    await expect(page.getByRole('option', { name: 'Sanxei Tarde EU' })).toBeVisible();
    await expect(page.getByRole('option', { name: 'Santhrall' })).toBeHidden();
  });

  test('fits a phone, signed in, with a character missing its details', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 700 });
    await seedAuth(page);
    await mockOwnViews(
      page,
      [makeSimpleView('view-1', 'My Ladder', ['testuser'], 'WOW_FOREVER')],
      'wow_forever',
    );
    await mockSearch(page, [SANXEI]);
    await page.route(`${API}/entities/data?*`, (route) =>
      route.fulfill({
        json: synced(5, { equippedItemLevel: 0, items: null, talentGroups: null, guild: null }),
      }),
    );
    await page.goto('/wow-forever');

    await expect(page.getByText('My Ladder')).toBeVisible();
    await search(page).fill('sanxei');
    await page.getByRole('option', { name: 'Sanxei Tarde EU' }).click();

    const popup = page.getByRole('dialog', { name: 'Sanxei Tarde' });
    await expect(popup.getByRole('definition').getByText('–')).toBeVisible();
    await expect(popup.getByText("Equipment hasn't synced yet.")).toBeVisible();
    expect(await popup.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});
