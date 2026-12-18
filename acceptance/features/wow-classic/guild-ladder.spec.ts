import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { ladder, LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: a guild ladder', () => {
  test.beforeEach(({ page }) => seedAuth(page));

  test('the owner creates a ladder of a whole guild from its name and realm', async ({ page }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
    });

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Create your first ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await expect(page.getByLabel('Ladder name')).toHaveCount(0);
    await page.getByLabel('Guild name').fill('Olympus');
    await page.getByPlaceholder('Realm').fill('sti');
    await page.getByText('Stitches').click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTitle('Guild found')).toBeVisible();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Olympus' })).toBeVisible();
    expect(backend.created()).toEqual({
      name: 'Olympus',
      entities: [
        { type: 'wow', name: 'Olympus', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    } satisfies LadderRequest<ClassicEntity>);
  });

  test('a user joins the ladder that already follows their guild, and it opens', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      isGuildTracked: true,
    });

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Create your first ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await page.getByLabel('Guild name').fill('Olympus');
    await page.getByPlaceholder('Realm').fill('sti');
    await page.getByText('Stitches').click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('Olympus already has a ladder')).toBeVisible();
    await page.getByRole('button', { name: 'Join', exact: true }).click();

    await expect(page).toHaveURL(`/wow-classic/${VALID_VIEW_ID}`);
    await expect(page.getByText('You joined Olympus')).toBeVisible();
    await expect(page.getByText('Yolo')).toBeVisible();
    await page.goto('/wow-classic');
    await expect(page.getByText('sanxei +1')).toBeVisible();
  });

  test('a user joins the ladder of a guild from its link, and leaves it there', async ({ page }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
      group: { type: 'wow', name: 'olympus', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE', blizzardId: 1 },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Join', exact: true }).click();

    await expect(page.getByText('You joined My Ladder')).toBeVisible();
    await expect(page).toHaveURL(`/wow-classic/${VALID_VIEW_ID}`);
    expect(backend.created()).toEqual({
      name: 'My Ladder',
      entities: [{ type: 'wow', name: 'olympus', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' }],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    } satisfies LadderRequest<ClassicEntity>);

    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    await expect(page.getByText('You left My Ladder')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join', exact: true })).toBeEnabled();
  });

  test('an owner is sent to the ladder of their guild instead of joining it again', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [{ ...ladder('WOW_CLASSIC', VALID_VIEW_ID, 'Olympus'), extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true } }],
      isGuildTracked: true,
    });

    await page.goto('/wow-classic');
    await expect(page.getByRole('heading', { name: 'Olympus' })).toBeVisible();
    await page.getByRole('button', { name: 'New ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await page.getByLabel('Guild name').fill('Olympus');
    await page.getByPlaceholder('Realm').fill('sti');
    await page.getByText('Stitches').click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByText('Olympus is already in your list')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Join', exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'Open ladder' }).click();
    await expect(page).toHaveURL(`/wow-classic/${VALID_VIEW_ID}`);
  });

  test('an owner leaves the ladder of a guild from their list', async ({ page }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [
        {
          ...ladder('WOW_CLASSIC', VALID_VIEW_ID, 'Olympus'),
          owners: ['sanxei', 'testuser'],
          extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
        },
      ],
    });

    await page.goto('/wow-classic');
    await page.getByTitle('Leave ladder').click();

    await expect(page.getByRole('heading', { name: 'Olympus' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  test('the last owner of the ladder of a guild is asked before leaving, since that deletes it', async ({ page }) => {
    const backend = await mockLadderBackend(page, {
      game: 'WOW_CLASSIC',
      ladders: [{ ...ladder('WOW_CLASSIC', VALID_VIEW_ID, 'Olympus'), extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true } }],
    });

    await page.goto('/wow-classic');
    await page.getByTitle('Leave ladder').click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    expect(backend.deleted()).toBe(false);

    await page.getByTitle('Leave ladder').click();
    await page.getByRole('button', { name: 'Leave and delete' }).click();
    await expect(page.getByRole('heading', { name: 'Olympus' })).toBeHidden();
    expect(backend.deleted()).toBe(true);
  });

  // The backend keeps a guild ladder's characters in step with the roster.
  test('the owner of a guild ladder does not get the Edit button', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [classicCharacter('Yolo', 22)],
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });
});
