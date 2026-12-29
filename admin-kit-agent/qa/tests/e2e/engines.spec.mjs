// Cold navigation catches server/client text differences that Chromium alone misses.
import { test, expect } from '@playwright/test';
import { DESKTOP, MOBILE } from '../../lib/config.mjs';
import { open, scrollX } from '../../lib/browser.mjs';
import { REDIRECTS, ROUTES } from '../../lib/routes.mjs';

for (const route of ROUTES) {
  const security = route === '/profile/security';
  for (const variant of security ? ['mobile', 'desktop'] : ['default']) {
    test(`${route} · ${variant}`, async ({ browser, browserName }) => {
      const device = variant === 'mobile' || (variant === 'default' && browserName === 'webkit') ? MOBILE : DESKTOP;
      const { context, page, log } = await open(browser, device);
      try {
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        expect(new URL(page.url()).pathname).toBe(REDIRECTS[route] ?? route);
        await expect(page.locator('h1')).toHaveCount(1);
        await page.waitForLoadState('networkidle');
        expect(await scrollX(page)).toBe(0);
        if (route === '/' && browserName === 'webkit') {
          // Exercise interruption of an actual opening animation, even on the reduced-motion device.
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          const banner = page.getByRole('banner');
          await banner.getByRole('button', { name: 'Open main menu' }).click();
          const menu = page.getByRole('dialog', { name: 'Main menu' });
          await menu.getByRole('link', { name: 'Analytics', exact: true }).click();
          await expect(page).toHaveURL(/\/analytics$/);
          await banner.getByRole('button', { name: 'Search pages' }).click();
          await expect(page.getByPlaceholder('Search pages…')).toBeVisible();
        }
        if (security) {
          const sessions = page.getByRole('button', { name: /^Sign out of / });
          const count = await sessions.count();
          expect(count).toBeGreaterThan(0);
          await sessions.first().click();
          await page.getByRole('button', { name: 'Sign out', exact: true }).click();
          await expect(sessions).toHaveCount(count - 1);
        }
        if (route === '/invoice/payment' || route === '/invoice/business') {
          const price = page.getByRole('textbox', { name: 'Unit price' }).first();
          const print = page.getByRole('button', { name: /Print/ });
          for (const value of ['USD', '12\u200e50', '12,50', '0']) {
            await price.fill(value);
            await price.press('Tab');
            if (value === '0' || value === '12,50') {
              await expect(print).toBeEnabled();
              await expect(price).toHaveValue(value === '0' ? '$0.00' : '$12.50');
            } else {
              await expect(print).toBeDisabled();
            }
          }
        }
        expect(log.hydrationErrors).toEqual([]);
        expect(log.pageErrors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
}
