import { test, expect } from '@playwright/test';
import { WowProfile } from '@/games/wow/retail/api/wow-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend, SyncRequest } from '../../mocks/ladders';
import { mockCharacter, mockStaticData, WowEntity } from '../../mocks/wow';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Retail: syncing a ladder', () => {
  test('syncing brings the ladder up to date, then it waits before it can sync again', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      members: [{ ...mockCharacter, score: 3000 }],
    });
    backend.membersAfterSync = [{ ...mockCharacter, score: 3100 }];

    await page.goto(`/wow/${VALID_VIEW_ID}`);
    const arthas = page.getByRole('button').filter({ hasText: 'Arthas' });
    await expect(arthas).toContainText('3,000');
    await page.getByRole('button', { name: 'Sync' }).click();

    await expect(page.getByRole('button', { name: 'Syncing...' })).toBeDisabled();
    expect(backend.syncRequested()).toEqual({
      type: 'CACHE_GAME_VIEW_DATA_TASK',
      arguments: { viewId: VALID_VIEW_ID },
    } satisfies SyncRequest);
    // The task is polled every 5s.
    await expect(arthas).toContainText('3,100', { timeout: 10_000 });
    // The button counts down to the next sync, and waits for it.
    await expect(page.getByRole('button', { name: /^Next sync in/ })).toBeDisabled();
  });

  test('a sync goes on when the user leaves the ladder, and it is up to date when they return', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      members: [{ ...mockCharacter, score: 3000 }],
    });
    backend.membersAfterSync = [{ ...mockCharacter, score: 3100 }];

    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Sync' }).click();
    await page.getByRole('link', { name: 'Back' }).click();
    await page.getByRole('button', { name: /My Ladder/ }).click();
    await expect(page.getByRole('button', { name: 'Syncing...' })).toBeDisabled();

    await page.getByRole('link', { name: 'Back' }).click();
    await expect(page.getByText('My Ladder synced')).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: /My Ladder/ }).click();
    await expect(page.getByRole('button').filter({ hasText: 'Arthas' })).toContainText('3,100');
    await expect(page.getByRole('button', { name: /^Next sync in/ })).toBeDisabled();
  });

  test('a sync that takes too long asks for patience, and is never called failed', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockStaticData(page);
    const backend = await mockLadderBackend<WowProfile, WowEntity>(page, {
      game: 'WOW',
      members: [mockCharacter],
    });
    backend.isSyncStuck = true;
    await page.clock.install();
    const passTimeUntilTold = (message: string) =>
      expect(async () => {
        await page.clock.runFor(2_500);
        await expect(page.getByText(message)).toBeVisible({ timeout: 200 });
      }).toPass({ intervals: [50] });

    await page.goto(`/wow/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Sync' }).click();

    await passTimeUntilTold('My Ladder is taking longer than usual to sync. Hang on a little longer.');
    await expect(page.getByRole('button', { name: 'Syncing...' })).toBeDisabled();
    await passTimeUntilTold(
      'My Ladder is taking longer than expected. Check it in a few minutes.',
    );
    await expect(page.getByRole('button', { name: 'Sync' })).toBeEnabled();
    await expect(page.getByText(/failed/)).toBeHidden();
  });
});
