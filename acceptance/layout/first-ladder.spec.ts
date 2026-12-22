// Layout rule: signed in with no ladder yet, the ways to start and the example beside them fit a
// laptop's screen, with nothing to scroll to before choosing one.
import { test, expect } from '@playwright/test';
import { seedAuth } from '../mocks/account';
import { mockOwnViews } from '../mocks/views';
import { mockStaticData } from '../mocks/wow';

for (const game of ['wow', 'wow-forever', 'wow-classic', 'lol']) {
  test(`${game}: the first ladder fits a laptop's screen`, async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, [], game.replace('-', '_'));
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto(`/${game}`);

    await expect(page.getByRole('region', { name: 'Start your first ladder' })).toBeInViewport({
      ratio: 1,
    });
  });
}
