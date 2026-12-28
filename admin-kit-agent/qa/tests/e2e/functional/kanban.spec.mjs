// Flow: Kanban board. Mouse drag, keyboard drag, move from the menu; the
// polite live region announces each move with title, column and position.
import { test, expect } from '@playwright/test';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

const column = (page, name) => page.getByRole('region', { name, exact: true });
const titles = (page, name) => column(page, name).getByRole('heading', { level: 3 }).allInnerTexts();
const live = (page) => page.getByRole('main').locator('[role="status"][aria-live="polite"]').last();

async function board(browser) {
  const session = await open(browser, DESKTOP);
  await load(session.page, '/task/kanban');
  await expect(column(session.page, 'To do').getByRole('heading', { level: 3 })).toHaveCount(4);
  return session;
}

test('kanban · mouse drag moves a card to another column and is announced', async ({ browser }) => {
  const { context, page, log } = await board(browser);
  const title = 'Draft the spring newsletter';
  const handle = page.getByRole('button', { name: `Drag ${title}` });
  const target = column(page, 'In progress').getByRole('heading', { level: 3 }).first();
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + 20, { steps: 5 });
  await page.mouse.move(to.x + 20, to.y - 6, { steps: 15 });
  await page.mouse.move(to.x + 22, to.y - 4, { steps: 3 });
  await page.mouse.up();
  await expect.poll(() => titles(page, 'In progress')).toContain(title);
  expect(await titles(page, 'To do')).not.toContain(title);
  expect(await titles(page, 'In progress')).toHaveLength(4);
  await expect(live(page)).toContainText(title);
  await expect(live(page)).toContainText('In progress');
  await expect(live(page)).toContainText(/\d+ of 4/);
  test.info().annotations.push({ type: 'observed', description: await live(page).innerText() });
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('kanban · keyboard drag: Enter on the handle, Tab to a column, arrow, Enter', async ({ browser }) => {
  const { context, page, log } = await board(browser);
  const title = 'Audit colour contrast on the checkout';
  await page.getByRole('button', { name: `Drag ${title}` }).focus();
  // React Aria starts and ends a keyboard drag asynchronously: give each step a moment.
  for (const key of ['Enter', 'Tab', 'ArrowDown', 'Enter']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
  }
  await expect.poll(() => titles(page, 'In progress')).toContain(title);
  expect(await titles(page, 'To do')).toHaveLength(3);
  await expect(live(page)).toContainText(title);
  await expect(live(page)).toContainText('In progress');
  await expect(live(page)).toContainText(/\d+ of 4/);
  test.info().annotations.push({ type: 'observed', description: await live(page).innerText() });
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('kanban · "Move to" in the card menu moves the card and is announced', async ({ browser }) => {
  const { context, page, log } = await board(browser);
  const title = 'Interview five wholesale customers';
  await page.getByRole('button', { name: `Actions for ${title}` }).click();
  await page.getByRole('menuitem', { name: 'Review' }).click();
  await expect.poll(() => titles(page, 'Review')).toContain(title);
  expect(await titles(page, 'Review')).toHaveLength(4);
  await expect(live(page)).toContainText(title);
  await expect(live(page)).toContainText('Review');
  await expect(live(page)).toContainText('4 of 4');
  test.info().annotations.push({ type: 'observed', description: await live(page).innerText() });
  expect(log.pageErrors).toEqual([]);
  await context.close();
});
