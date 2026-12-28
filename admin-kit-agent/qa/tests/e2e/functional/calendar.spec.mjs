// Flow: Calendar. Four views, arrow-key navigation in the month grid,
// add / edit / delete an event. Dates are computed from the grid itself, so the
// test does not depend on the day it runs.
import { test, expect } from '@playwright/test';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

async function calendar(browser) {
  const session = await open(browser, DESKTOP);
  await load(session.page, '/calendar');
  await expect(session.page.getByRole('grid')).toBeVisible();
  return session;
}

test('calendar · Month, Week, Day and Year views each show their own content', async ({ browser }) => {
  const { context, page, log } = await calendar(browser);
  const views = page.getByRole('radiogroup', { name: 'Calendar view' });
  const main = page.getByRole('main');
  const seen = {};
  for (const view of ['Week', 'Day', 'Year', 'Month']) {
    // React Aria radios: the input is visually hidden, so click its label.
    await views.getByText(view, { exact: true }).click();
    await expect(views.getByRole('radio', { name: view, exact: true })).toBeChecked();
    await expect(main.getByRole('group', { name: 'Change the dates shown' }).getByRole('button').first()).toHaveAccessibleName(
      new RegExp(`previous ${view}`, 'i'),
    );
    seen[view] = (await main.innerText()).replace(/\s+/g, ' ').length;
    await expect(main.getByRole('heading', { level: 2 }).first()).toBeVisible();
  }
  // Month view: a grid named by its heading, weekday headers and one day marked as today.
  const grid = page.getByRole('grid');
  await expect(grid.getByRole('columnheader')).toHaveCount(7);
  await expect(grid).toHaveAccessibleName(await main.getByRole('heading', { level: 2 }).first().innerText());
  await expect(grid.getByRole('button', { name: /, today/ })).toHaveCount(1);
  expect(new Set(Object.values(seen)).size, 'the four views differ').toBeGreaterThan(2);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('calendar · arrow keys move through the days, across the month boundary', async ({ browser }) => {
  const { context, page } = await calendar(browser);
  const grid = page.getByRole('grid');
  const day = (date) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
  // Start from the day the grid calls today.
  const todayButton = grid.getByRole('button', { name: /, today/ });
  const label = await todayButton.getAttribute('aria-label');
  const today = new Date(`${label.split(',').slice(1, 3).join(',')} UTC`);
  expect(Number.isNaN(today.getTime()), `could not read a date from "${label}"`).toBe(false);
  await todayButton.focus();
  await page.keyboard.press('ArrowRight');
  const next = new Date(today.getTime() + 86400000);
  await expect(page.locator(':focus')).toHaveAccessibleName(new RegExp('^' + day(next)));
  await page.keyboard.press('ArrowDown');
  const week = new Date(next.getTime() + 7 * 86400000);
  await expect(page.locator(':focus')).toHaveAccessibleName(new RegExp('^' + day(week)));
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator(':focus')).toHaveAccessibleName(new RegExp('^' + day(today)));
  await context.close();
});

test('calendar · add, edit and delete an event', async ({ browser }) => {
  const { context, page, log } = await calendar(browser);
  const grid = page.getByRole('grid');
  await page.getByRole('button', { name: 'Add event' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Title' }).fill('Bcoders demo');
  await dialog.getByRole('button', { name: 'Add event' }).click();
  await expect(dialog).toBeHidden();
  // Today may already be full ("+1 more"), so look in the day view of today if the chip is folded away.
  const added = grid.getByRole('button', { name: /Edit event: .*Bcoders demo/ });
  if ((await added.count()) === 0) await grid.getByRole('button', { name: /more on .*open day/ }).first().click();
  const event = page.getByRole('main').getByRole('button', { name: /Edit event: .*Bcoders demo/ }).first();
  await expect(event).toBeVisible();

  await event.click();
  const edit = page.getByRole('dialog');
  await expect(edit.getByRole('textbox', { name: 'Title' })).toHaveValue('Bcoders demo');
  await edit.getByRole('textbox', { name: 'Title' }).fill('Bcoders edited');
  await edit.getByRole('button', { name: /save/i }).click();
  await expect(edit).toBeHidden();
  const edited = page.getByRole('main').getByRole('button', { name: /Edit event: .*Bcoders edited/ }).first();
  await expect(edited).toBeVisible();
  await expect(page.getByRole('main').getByRole('button', { name: /Bcoders demo/ })).toHaveCount(0);

  await edited.click();
  await page.getByRole('dialog').getByRole('button', { name: /delete/i }).click();
  // A confirmation step, if there is one.
  const confirm = page.getByRole('alertdialog').getByRole('button', { name: /delete/i });
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  await expect(page.getByRole('main').getByRole('button', { name: /Bcoders edited/ })).toHaveCount(0);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});
