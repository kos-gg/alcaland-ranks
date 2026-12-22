import { test, expect } from '@playwright/test';
import { seedAuth } from '../../mocks/account';
import { mockOwnViews } from '../../mocks/views';
import { mockEntitiesExist, mockStaticData, mockViewDetailApis } from '../../mocks/wow';
import { API, VALID_VIEW_ID } from '../../constants';
import { pickRealm } from './helpers';
import { WowProfile } from '@/games/wow/retail/api/wow-types';
import { LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { WowEntity } from '../../mocks/wow';

test.describe('create view', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, []);
    await mockEntitiesExist(page);
  });

  test('says so when the operation fails', async ({ page }) => {
    await page.route(`${API}/views`, (route) => route.fulfill({ json: { id: 'op-fail-123' } }));
    await page.route(`${API}/operations/op-fail-123`, (route) =>
      route.fulfill({ json: { id: 'op-fail-123', status: 'FAILED' } }),
    );

    await page.goto('/');
    await page.getByRole('button', { name: 'Track your friends' }).click();

    await page.getByPlaceholder('e.g., Main Push Team').fill('My New Ladder');
    await page.getByPlaceholder('Name').fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('alert')).toHaveText('Failed to create My New Ladder');
  });

  test('New ladder, in the bar of any page, opens the create dialog over the list', async ({
    page,
  }) => {
    await mockViewDetailApis(page);
    await page.goto(`/wow/${VALID_VIEW_ID}`);

    await page.getByRole('button', { name: 'New ladder' }).click();

    await expect(page).toHaveURL('/wow');
    await expect(page.getByPlaceholder('e.g., Main Push Team')).toBeVisible();
  });

  test('a click outside closes the dialog only while there is nothing typed', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    const name = page.getByPlaceholder('e.g., Main Push Team');
    await expect(name).toBeFocused();

    await page.keyboard.type('My New Ladder');
    await page.mouse.click(5, 5);
    await expect(name).toHaveValue('My New Ladder');

    await name.fill('');
    await page.mouse.click(5, 5);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('characters are added one after another with Enter, without the mouse', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByPlaceholder('Name').first().fill('Arthas');
    await page.getByLabel('Realm').fill('Tar');

    // The first Enter picks the realm in the list, the next one adds the character.
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Realm')).toHaveValue('Tarren Mill');
    await expect(page.getByTitle('Character found')).toBeHidden();
    await page.keyboard.press('Enter');

    await expect(page.getByTitle('Character found')).toBeVisible();
    await page.keyboard.type('Jaina');
    await expect(page.getByPlaceholder('Name').nth(1)).toHaveValue('Jaina');
  });

  test('flags a character that does not exist and blocks submitting', async ({ page }) => {
    await page.route(`${API}/entities/exists`, (route) =>
      route.fulfill({
        json: {
          exist: [],
          nonExisting: [{ name: 'Fake', region: 'eu', realm: 'tarren-mill' }],
          unchecked: [],
        },
      }),
    );

    await page.goto('/');
    await page.getByRole('button', { name: 'Track your friends' }).click();

    await page.getByPlaceholder('e.g., Main Push Team').fill('My New Ladder');
    await page.getByPlaceholder('Name').first().fill('Fake');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByTitle('Character not found')).toBeVisible();
    await expect(
      page.getByText('Fake was not found. Check the name, realm and region.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create', exact: true })).toBeDisabled();

    await page.getByTitle('Remove').click();
    await expect(
      page.getByText('Fake was not found. Check the name, realm and region.'),
    ).toHaveCount(0);
  });

  test('shows a found indicator and only submits verified characters', async ({ page }) => {
    await page.route(`${API}/views`, (route) => route.fulfill({ json: { id: 'op-123' } }));
    await page.route(`${API}/operations/op-123`, (route) =>
      route.fulfill({ json: { id: 'op-123', status: 'PENDING' } }),
    );

    await page.goto('/');
    await page.getByRole('button', { name: 'Track your friends' }).click();

    await page.getByPlaceholder('e.g., Main Push Team').fill('My New Ladder');
    await page.getByPlaceholder('Name').first().fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByTitle('Character found')).toBeVisible();

    await page.getByPlaceholder('Name').last().fill('Sylvanas');
    await expect(page.getByRole('button', { name: 'Create', exact: true })).toBeDisabled();

    const request = page.waitForRequest((r) => r.url().endsWith('/views') && r.method() === 'POST');
    await page.getByPlaceholder('Name').last().fill('');
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    const entities = (await request).postDataJSON().entities;
    expect(entities).toHaveLength(1);
    expect(entities[0]).toMatchObject({ name: 'Arthas', realm: 'tarren-mill' });
  });
});

test.describe('WoW Retail: creating a ladder', () => {
  test('the owner creates a ladder from name and realm, and it syncs into their list', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      ladders: [],
    });
    backend.operationStatus = 'PENDING';

    await page.goto('/wow');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByPlaceholder('e.g., Main Push Team').fill('Push Crew');
    await page.getByPlaceholder('Name', { exact: true }).fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTitle('Character found')).toBeVisible();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Push Crew' })).toBeVisible();
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();
    expect(backend.created()).toEqual({
      name: 'Push Crew',
      entities: [{ type: 'wow', name: 'Arthas', region: 'eu', realm: 'tarren-mill' }],
      published: true,
      featured: false,
      game: 'WOW',
    } satisfies LadderRequest<WowEntity>);

    backend.operationStatus = 'COMPLETED';

    await expect(page.getByText('Synchronizing with server...')).toBeHidden();
    await expect(page.getByTitle('Delete view')).toBeVisible();
  });

  test('a ladder being created is still in the list after a visit to another game', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, [], 'wow_forever');
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      ladders: [],
    });
    backend.operationStatus = 'PENDING';
    await page.goto('/wow');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByPlaceholder('e.g., Main Push Team').fill('Push Crew');
    await page.getByPlaceholder('Name', { exact: true }).fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();

    await page.getByRole('link', { name: 'Forever' }).click();
    await expect(page.getByRole('region', { name: 'Start your first ladder' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Push Crew' })).toBeHidden();
    await page.getByRole('link', { name: 'Retail' }).click();

    await expect(page.getByRole('heading', { name: 'Push Crew' })).toBeVisible();
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();

    backend.operationStatus = 'COMPLETED';

    await expect(page.getByText('Synchronizing with server...')).toBeHidden();
    await expect(page.getByTitle('Delete view')).toBeVisible();
  });

  test('a ladder is still created when the connection drops for a moment', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      ladders: [],
    });
    backend.operationStatus = 'PENDING';
    let isConnected = false;
    let failedRequests = 0;
    await page.route(`${API}/operations/*`, (route) => {
      if (isConnected) return route.fallback();
      failedRequests += 1;
      return route.abort();
    });
    await page.goto('/wow');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByPlaceholder('e.g., Main Push Team').fill('Push Crew');
    await page.getByPlaceholder('Name', { exact: true }).fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect.poll(() => failedRequests).toBeGreaterThan(1);
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();

    isConnected = true;
    backend.operationStatus = 'COMPLETED';

    await expect(page.getByTitle('Delete view')).toBeVisible();
    await expect(page.getByRole('alert')).toBeHidden();
  });

  test('a ladder that fails to be created is told from another game', async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, [], 'wow_forever');
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      ladders: [],
    });
    backend.operationStatus = 'PENDING';
    await page.goto('/wow');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByPlaceholder('e.g., Main Push Team').fill('Push Crew');
    await page.getByPlaceholder('Name', { exact: true }).fill('Arthas');
    await pickRealm(page, 'Tarren Mill');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();

    await page.getByRole('link', { name: 'Forever' }).click();
    await expect(page).toHaveURL('/wow-forever');
    backend.operationStatus = 'FAILED';

    const failure = page.getByRole('alert');
    await expect(failure).toHaveText('Failed to create Push Crew');
    await failure.getByRole('button', { name: 'Close' }).click();
    await expect(failure).toBeHidden();
  });
});
