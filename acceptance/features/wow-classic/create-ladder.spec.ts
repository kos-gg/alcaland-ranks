import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { ClassicEntity } from '../../mocks/wow-classic';

test.describe('WoW Classic: creating a ladder', () => {
  test('the owner creates a Hardcore ladder from name and realm, and it syncs into their list', async ({
    page,
  }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
    });
    backend.operationStatus = 'PENDING';

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await expect(page.getByRole('button', { name: 'Hardcore' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByLabel('Ladder name').fill('One Life');
    await page.getByLabel('Name', { exact: true }).fill('Yolo');
    await page.getByPlaceholder('Realm').fill('nek');
    await page.getByText("Nek'Rosh").click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTitle('Character found')).toBeVisible();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'One Life' })).toBeVisible();
    await expect(page.getByText('Synchronizing with server...')).toBeVisible();
    expect(backend.created()).toEqual({
      name: 'One Life',
      entities: [
        { type: 'wow', name: 'Yolo', realm: 'nekrosh', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false },
    } satisfies LadderRequest<ClassicEntity>);

    backend.operationStatus = 'COMPLETED';

    await expect(page.getByText('Synchronizing with server...')).toBeHidden();
    await expect(page.getByTitle('Delete ladder')).toBeVisible();
  });

  test('an Era ladder is offered the Era realms, not the Hardcore ones', async ({ page }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
    });

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByRole('button', { name: 'Era', exact: true }).click();
    await page.getByPlaceholder('Realm').fill('s');

    await expect(page.getByText('Stonespine')).toBeVisible();
    await expect(page.getByText('Stitches')).toHaveCount(0);
  });

  test('characters are added one after another with Enter, without the mouse', async ({ page }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
    });

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Track your friends' }).click();
    await page.getByLabel('Name', { exact: true }).fill('Yolo');
    await page.getByPlaceholder('Realm').fill('nek');

    // The first Enter picks the realm in the list, the next one adds the character.
    await page.keyboard.press('Enter');
    await expect(page.getByPlaceholder('Realm')).toHaveValue("Nek'Rosh");
    await expect(page.getByTitle('Character found')).toBeHidden();
    await page.keyboard.press('Enter');

    await expect(page.getByTitle('Character found')).toBeVisible();
    await page.keyboard.type('Onelife');
    await expect(page.getByLabel('Name', { exact: true }).nth(1)).toHaveValue('Onelife');
  });
});
