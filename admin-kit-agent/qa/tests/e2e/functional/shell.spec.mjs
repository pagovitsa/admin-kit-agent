// Flow: app shell and keyboard. Sidebar collapse persists without a flash,
// mobile navigation, command palette focus trap, notifications, theme
// persistence, visible focus on Tab, reduced motion.
import { test, expect } from '@playwright/test';
import { DESKTOP, MOBILE } from '../../../lib/config.mjs';
import { load, open, settleAnimations, themeState } from '../../../lib/browser.mjs';
import { focusStop } from '../../../../skills/senior-frontend/scripts/page-audit.mjs';

test('shell · a collapsed sidebar stays collapsed after reload, with no expanded frame', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/');
  const toggle = page.getByRole('button', { name: 'Toggle sidebar' });
  const sidebar = page.getByRole('complementary').filter({ has: toggle });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const wide = (await sidebar.boundingBox()).width;
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(async () => (await sidebar.boundingBox()).width).toBeLessThan(wide / 2);
  // Crossing half width can happen midway through the collapse transition.
  // Compare every post-reload frame with the final width, not an intermediate one.
  await settleAnimations(page);
  const narrow = (await sidebar.boundingBox()).width;
  expect(narrow).toBeLessThan(wide / 2);

  // Record the sidebar on every animation frame of the next load, from the very first one.
  await context.addInitScript(() => {
    window.__frames = [];
    const sample = () => {
      const button = document.querySelector('button[aria-label="Toggle sidebar"]');
      const aside = button?.closest('aside');
      if (aside) window.__frames.push({ width: Math.round(aside.getBoundingClientRect().width), expanded: button.getAttribute('aria-expanded') });
      if (window.__frames.length < 70) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.reload({ waitUntil: 'load' });
  await expect.poll(() => page.evaluate(() => window.__frames.length), { timeout: 15000 }).toBe(70);
  const frames = await page.evaluate(() => window.__frames);
  const widths = [...new Set(frames.map((f) => f.width))];
  test.info().annotations.push({ type: 'observed', description: `70 frames, sidebar widths seen: ${widths.join(', ')} (collapsed ${narrow}, expanded ${wide})` });
  expect(widths, 'sidebar width on every frame after reload').toEqual([Math.round(narrow)]);
  // The state the button announces. On 0.2.0 the server HTML says aria-expanded="true" for the
  // first frames although the sidebar is drawn collapsed; it is recorded here, and the settled
  // state is what is asserted.
  const announced = [...new Set(frames.map((f) => f.expanded))];
  test.info().annotations.push({ type: 'observed', description: `aria-expanded values during the 70 frames: ${announced.join(', ')}` });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await context.close();
});

test('shell · Tab starts at "Skip to content"; every stop shows a focus indicator; the skip link moves focus to main', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/');
  const stops = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(60);
    stops.push(await page.evaluate(focusStop));
  }
  test.info().annotations.push({ type: 'observed', description: stops.map((s) => s.name).join(' → ') });
  const expected = [/^Skip to content$/, /^Admin Kit/, /^Toggle sidebar$/, /^Dashboard$/, /^E-commerce$/];
  expected.forEach((name, i) => expect(stops[i].name, `Tab stop ${i + 1}`).toMatch(name));
  expect(stops.filter((s) => !s.visibleFocus).map((s) => s.name), 'stops without a visible focus indicator').toEqual([]);

  await page.reload({ waitUntil: 'load' });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)).toBe('main');
  await context.close();
});

test('shell · ⌘K opens the command palette, focus stays inside, Escape returns it to the search button', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/');
  const search = page.getByRole('banner').getByRole('button', { name: /search pages/i });
  await search.focus();
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog', { name: /search pages/i });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('combobox')).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} stays in the palette`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(search).toBeFocused();

  // And it navigates.
  await search.click();
  await dialog.getByRole('combobox').fill('Kanban');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/task\/kanban$/);
  await context.close();
});

test('shell · notifications: "Mark all as read" clears the unread count', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/');
  const bell = page.getByRole('banner').getByRole('button', { name: /^Notifications/ });
  await expect(bell).toHaveAccessibleName('Notifications, 3 unread');
  await bell.click();
  const panel = page.getByRole('dialog', { name: 'Notifications' });
  await panel.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(bell).not.toHaveAccessibleName(/unread/);
  // The button just pressed is now disabled; wait until focus has settled inside the panel.
  await expect.poll(() => panel.evaluate((d) => d.contains(document.activeElement) && !document.activeElement.disabled)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(bell).toBeFocused();
  await context.close();
});

test('shell · the dark theme survives a reload', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/');
  expect((await themeState(page)).dark).toBe(false);
  const light = (await themeState(page)).background;
  await page.getByRole('banner').getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect.poll(async () => (await themeState(page)).dark).toBe(true);
  expect((await themeState(page)).stored).toBe('dark');
  await load(page, '/');
  const after = await themeState(page);
  expect(after.dark).toBe(true);
  expect(after.background).not.toBe(light);
  await expect(page.getByRole('banner').getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  expect(log.hydrationErrors).toEqual([]);
  await context.close();
});

test('shell at 375 · the menu opens, Escape returns focus, a link navigates', async ({ browser }) => {
  const { context, page } = await open(browser, MOBILE);
  await load(page, '/');
  const opener = page.getByRole('banner').getByRole('button', { name: 'Open main menu' });
  await opener.click();
  const menu = page.getByRole('dialog', { name: 'Main menu' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await menu.getByRole('link', { name: 'Analytics', exact: true }).click();
  await expect(page).toHaveURL(/\/analytics$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/analytics/i);
  await expect(menu).toBeHidden();
  await context.close();
});

test('shell · prefers-reduced-motion cuts animations and transitions to (almost) nothing', async ({ browser }) => {
  // Sample the animations while the dashboard loads (skeletons, charts), once per frame.
  const sample = () => {
    window.__anim = { longest: 0, seen: 0, endless: 0 };
    const tick = () => {
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming();
        if (!t) continue;
        window.__anim.seen += 1;
        if (t.iterations === Infinity) window.__anim.endless += 1;
        else window.__anim.longest = Math.max(window.__anim.longest, Number(t.duration) || 0);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const measure = async (condition) => {
    const { context, page } = await open(browser, condition);
    await context.addInitScript(sample);
    await load(page, '/', { settle: 1500 });
    const toggle = page.getByRole('button', { name: 'Toggle sidebar' });
    await toggle.click();
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => window.__anim);
    result.transition = await toggle.evaluate((el) => getComputedStyle(el.closest('aside')).transitionDuration);
    await context.close();
    return result;
  };
  const reduced = await measure({ ...DESKTOP, reducedMotion: 'reduce' });
  const normal = await measure({ ...DESKTOP, reducedMotion: 'no-preference' });
  test.info().annotations.push({ type: 'observed', description: `reduce: ${JSON.stringify(reduced)}; no-preference: ${JSON.stringify(normal)}` });
  expect(normal.longest, 'with normal motion something animates for real').toBeGreaterThan(50);
  expect(reduced.longest, 'longest animation with reduced motion (ms)').toBeLessThanOrEqual(1);
  expect(reduced.endless, 'endless animations with reduced motion').toBe(0);
});
