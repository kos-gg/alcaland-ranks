import { test, expect } from '@playwright/test';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types';
import { seedAuth } from '../../mocks/account';
import { ladder, LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { foreverCharacter, ForeverGuildEntity, mockWowhead } from '../../mocks/wow-forever';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Forever: a guild ladder', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockWowhead(page);
  });

  test('the owner creates a ladder of a whole guild from its name and region', async ({ page }) => {
    const backend = await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
    });

    await page.goto('/wow-forever');
    await page.getByRole('button', { name: 'Create your first ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await expect(page.getByLabel('Surname')).toHaveCount(0);
    await page.getByLabel('Guild name').fill('TSALAB');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTitle('Guild found')).toBeVisible();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'TSALAB' })).toBeVisible();
    expect(backend.created()).toEqual({
      name: 'TSALAB',
      entities: [{ type: 'wow_forever', name: 'TSALAB', region: 'eu' }],
      published: true,
      featured: false,
      game: 'WOW_FOREVER',
      extraArguments: { type: 'wow', isGuild: true },
    } satisfies LadderRequest<ForeverGuildEntity>);
  });

  test('a user joins the ladder that already follows their guild, and it opens', async ({ page }) => {
    await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      isGuildTracked: true,
    });

    await page.goto('/wow-forever');
    await page.getByRole('button', { name: 'Create your first ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await page.getByLabel('Guild name').fill('TSALAB');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('TSALAB already has a ladder')).toBeVisible();
    await page.getByRole('button', { name: 'Join', exact: true }).click();

    await expect(page).toHaveURL(`/wow-forever/${VALID_VIEW_ID}`);
    await expect(page.getByText('You joined TSALAB')).toBeVisible();
    await expect(page.getByText('Daxan Windfury')).toBeVisible();
    await page.goto('/wow-forever');
    await expect(page.getByText('sanxei +1')).toBeVisible();
  });

  test('a user joins the ladder of a guild from its link, and leaves it there', async ({ page }) => {
    const backend = await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [],
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      owner: null,
      group: { type: 'wow_forever', name: 'tsalab', region: 'eu', blizzardId: 1 },
    });

    await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Join', exact: true }).click();

    await expect(page.getByText('You joined My Ladder')).toBeVisible();
    await expect(page).toHaveURL(`/wow-forever/${VALID_VIEW_ID}`);
    expect(backend.created()).toEqual({
      name: 'My Ladder',
      entities: [{ type: 'wow_forever', name: 'tsalab', region: 'eu' }],
      published: true,
      featured: false,
      game: 'WOW_FOREVER',
      extraArguments: { type: 'wow', isGuild: true },
    } satisfies LadderRequest<ForeverGuildEntity>);

    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    await expect(page.getByText('You left My Ladder')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join', exact: true })).toBeEnabled();
  });

  test('an owner is sent to the ladder of their guild instead of joining it again', async ({ page }) => {
    await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [{ ...ladder('WOW_FOREVER', VALID_VIEW_ID, 'TSALAB'), extraArguments: { type: 'wow', isGuild: true } }],
      isGuildTracked: true,
    });

    await page.goto('/wow-forever');
    await expect(page.getByRole('heading', { name: 'TSALAB' })).toBeVisible();
    await page.getByRole('button', { name: 'New ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await page.getByLabel('Guild name').fill('TSALAB');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByText('TSALAB is already in your list')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join', exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'Open ladder' }).click();
    await expect(page).toHaveURL(`/wow-forever/${VALID_VIEW_ID}`);
  });

  test('an owner leaves the ladder of a guild from their list', async ({ page }) => {
    const backend = await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      ladders: [
        {
          ...ladder('WOW_FOREVER', VALID_VIEW_ID, 'TSALAB'),
          owners: ['sanxei', 'testuser'],
          extraArguments: { type: 'wow', isGuild: true },
        },
      ],
    });

    await page.goto('/wow-forever');
    await page.getByTitle('Leave ladder').click();

    await expect(page.getByRole('heading', { name: 'TSALAB' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('the last owner of the ladder of a guild is asked before leaving, since that deletes it', async ({ page }) => {
    const backend = await mockLadderBackend(page, {
      game: 'WOW_FOREVER',
      ladders: [{ ...ladder('WOW_FOREVER', VALID_VIEW_ID, 'TSALAB'), extraArguments: { type: 'wow', isGuild: true } }],
    });

    await page.goto('/wow-forever');
    await page.getByTitle('Leave ladder').click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    expect(backend.deleted()).toBe(false);

    await page.getByTitle('Leave ladder').click();
    await page.getByRole('button', { name: 'Leave and delete' }).click();
    await expect(page.getByRole('heading', { name: 'TSALAB' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  // The backend keeps a guild ladder's characters in step with the roster.
  test('the owner of a guild ladder does not get the Edit button', async ({ page }) => {
    await mockLadderBackend<ForeverCharacter, ForeverGuildEntity>(page, {
      game: 'WOW_FOREVER',
      members: [foreverCharacter('Daxan', 'Windfury', 22)],
      isGuild: true,
    });

    await page.goto(`/wow-forever/${VALID_VIEW_ID}`);

    await expect(page.getByText('Daxan Windfury')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });
});
