import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { ladder, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { mockWowhead } from '../../mocks/wow-forever';
import { VALID_VIEW_ID } from '../../constants';

test.describe("WoW Classic: a ladder wears its mode's look", () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockWowhead(page);
  });

  test('an Era ladder is on parchment, also for whoever only follows it', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [ladder('WOW_CLASSIC', VALID_VIEW_ID, 'Old Roads')],
      members: [classicCharacter('Yolo', 22, { id: 1 })],
      owner: 'sanxei',
      extraArguments: { type: 'wow_classic', mode: 'ERA', isGuild: false },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-classic-mode', 'era');
  });

  test("a Hardcore ladder keeps the game's own look", async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [ladder('WOW_CLASSIC', VALID_VIEW_ID, 'One Life')],
      members: [classicCharacter('Yolo', 22, { id: 1 })],
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-classic-mode');
  });

  test('the header says the mode, how many reached level 60 and how many have died', async ({
    page,
  }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [ladder('WOW_CLASSIC', VALID_VIEW_ID, 'One Life')],
      members: [
        classicCharacter('Yolo', 60, { id: 1 }),
        classicCharacter('Brakk', 14, { id: 2, isDead: true }),
        classicCharacter('Mirel', 31, { id: 3 }),
      ],
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    const header = page.locator('header', { has: page.getByRole('heading', { name: 'One Life' }) });
    await expect(header).toContainText('Hardcore');
    await expect(header).toContainText('3 characters');
    await expect(header).toContainText('1 at level 60');
    await expect(header).toContainText('1 dead');
  });

  test('the list says the mode of each ladder, of its own and of those followed', async ({
    page,
  }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [
        {
          ...ladder('WOW_CLASSIC', 'own-ladder', 'One Life'),
          extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false },
        },
      ],
    });
    backend.followed = [
      {
        ...ladder('WOW_CLASSIC', 'followed-ladder', 'Old Roads'),
        owners: ['sanxei'],
        extraArguments: { type: 'wow_classic', mode: 'ERA', isGuild: false },
      },
    ];

    await page.goto('/wow-classic');

    await expect(page.getByRole('button', { name: 'One Life Hardcore testuser' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Old Roads Following Era sanxei' })).toBeVisible();
  });
});
