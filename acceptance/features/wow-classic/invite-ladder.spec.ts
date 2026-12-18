import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: inviting to a ladder', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
  });

  test('an owner gets a link that invites someone to own the ladder with them', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, { game: 'WOW_CLASSIC', members: [classicCharacter('Yolo', 22)] });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Invite an owner…' }).click();

    await expect(page.getByRole('textbox', { name: 'Invitation link' })).toHaveValue(
      new URL(`/wow-classic/${VALID_VIEW_ID}?invite=invite-token`, page.url()).href,
    );
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('a user opens an invitation link, accepts it and finds the ladder in their list', async ({ page }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
    });
    backend.invitation = 'invite-token';

    await page.goto(`/wow-classic/${VALID_VIEW_ID}?invite=invite-token`);
    await expect(page.getByRole('dialog', { name: 'Invited to My Ladder' })).toBeVisible();
    await page.getByRole('button', { name: 'Accept' }).click();

    await expect(page.getByText("You're now an owner of My Ladder")).toBeVisible();
    await expect(page).toHaveURL(`/wow-classic/${VALID_VIEW_ID}/my-ladder`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await expect(page.getByRole('menuitem', { name: 'Invite an owner…' })).toBeVisible();
    await page.keyboard.press('Escape');
    expect(backend.accepted()).toEqual({ token: 'invite-token' });

    await page.goto('/wow-classic');
    await expect(page.getByRole('heading', { name: 'My Ladder' })).toBeVisible();
  });

  test('a used invitation link says so, and leaves the ladder to follow', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
      members: [classicCharacter('Yolo', 22)],
      owner: null,
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}?invite=invite-token`);
    await page.getByRole('button', { name: 'Accept' }).click();

    await expect(page.getByText('This invitation has expired or was already used. Ask for a new one.')).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeEnabled();
  });
});
