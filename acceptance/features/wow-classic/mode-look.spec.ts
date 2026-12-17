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
});
