// Flows: Data tables (sort, pagination, search, selection, state previews)
// and Manage Team (pagination, sort, role filter, add and remove a member).
import { test, expect } from '@playwright/test';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

const bodyRows = (table) => table.locator('tbody tr');

test('data tables · sort, pagination, search and selection', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/tables/data-tables');
  const main = page.getByRole('main');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.locator('caption')).toHaveText('Customers');
  await expect(bodyRows(table)).toHaveCount(10);
  await expect(main.getByText('1–10 of 40')).toBeVisible();

  // Sort by company.
  const header = table.getByRole('columnheader', { name: 'Company' });
  await header.getByRole('button').click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  const companies = await bodyRows(table).evaluateAll((rows) => rows.map((r) => r.cells[2].innerText.trim()));
  expect(companies).toEqual([...companies].sort((a, b) => a.localeCompare(b, 'en')));
  await header.getByRole('button').click();
  await expect(header).toHaveAttribute('aria-sort', 'descending');

  // Next page.
  await main.getByRole('button', { name: 'Go to next page' }).click();
  await expect(main.getByText('11–20 of 40')).toBeVisible();
  await expect(main.getByRole('button', { name: 'Page 2, current page' })).toBeVisible();

  // Pasted whitespace must not hide an existing match or report an empty dataset.
  const search = main.getByRole('searchbox', { name: 'Search customers' });
  await search.fill('  Imani  ');
  await expect(bodyRows(table)).toHaveCount(1);
  await expect(table.getByText('Imani Okafor')).toBeVisible();
  await search.fill('   ');
  await expect(bodyRows(table)).toHaveCount(10);
  await expect(main.getByText('1–10 of 40')).toBeVisible();

  // Search narrows to one row, which can be selected.
  await main.getByRole('searchbox', { name: 'Search customers' }).fill('Imani');
  await expect(bodyRows(table)).toHaveCount(1);
  await table.getByRole('checkbox', { name: 'Select Imani Okafor' }).check({ force: true });
  await expect(table.getByRole('checkbox', { name: 'Select Imani Okafor' })).toBeChecked();
  // The range is only shown with more than one page or with a selection.
  await expect(main.getByText(/1 selected · 1–1 of 1/)).toBeVisible();

  // The same search box filters by plan.
  await main.getByRole('searchbox', { name: 'Search customers' }).fill('Business');
  await expect(main.getByText(/of 12$/)).toBeVisible();
  await main.getByRole('searchbox', { name: 'Search customers' }).fill('zzz-no-such-customer');
  await expect(bodyRows(table).getByRole('checkbox')).toHaveCount(0);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('data tables · error state offers Retry, empty state offers sample data', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/tables/data-tables');
  const main = page.getByRole('main');
  const states = main.getByRole('radiogroup', { name: 'Preview a table state' });
  await states.getByText('Error', { exact: true }).click();
  await expect(main.getByRole('alert')).toBeVisible();
  await expect(main.getByRole('button', { name: 'Retry' })).toBeVisible();
  await states.getByText('Empty', { exact: true }).click();
  await expect(main.getByRole('button', { name: 'Add sample customers' })).toBeVisible();
  await states.getByText('Loading', { exact: true }).click();
  await expect(main.getByRole('status').first()).toBeAttached();
  await states.getByText('Data', { exact: true }).click();
  await expect(bodyRows(page.getByRole('table', { name: 'Customers' }))).toHaveCount(10);
  await context.close();
});

test('manage team · pagination, sort and role filter', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/manage-team');
  const main = page.getByRole('main');
  const table = page.getByRole('table', { name: 'Team members' });
  await expect(main.getByText('1–8 of 28')).toBeVisible();
  await main.getByRole('button', { name: 'Go to page 2' }).click();
  await expect(main.getByText('9–16 of 28')).toBeVisible();

  const header = table.getByRole('columnheader', { name: 'Name' });
  await header.getByRole('button').click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending');

  await main.getByRole('button', { name: /^Filter by role/ }).click();
  await page.getByRole('menuitemradio', { name: 'Viewer' }).click();
  await page.keyboard.press('Escape');
  await expect(main.getByText(/of 10$/)).toBeVisible();
  await expect(main.getByRole('button', { name: /^Filter by role: Viewer/ })).toBeVisible();
  const roles = await bodyRows(table).evaluateAll((rows) => rows.map((r) => r.innerText));
  for (const row of roles) expect(row).toContain('Viewer');
  // Audit 0.2.0: this table has no row selection (DataTable default "none").
  await expect(table.getByRole('checkbox')).toHaveCount(0);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('manage team · add a member, then remove them with confirmation; the dialog traps focus', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/manage-team');
  const main = page.getByRole('main');
  await expect(main.getByText('1–8 of 28')).toBeVisible();
  const add = main.getByRole('button', { name: 'Add member' });
  await add.click();
  const dialog = page.getByRole('dialog', { name: 'Add member' });
  await expect(dialog).toBeVisible();
  // Focus stays inside the dialog for 15 Tabs; Escape gives it back to the trigger.
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} stays in the dialog`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(add).toBeFocused();

  await add.click();
  await dialog.getByRole('textbox', { name: 'Full name' }).fill('Bcoders Tester');
  await dialog.getByRole('textbox', { name: 'Email' }).fill('tester@bcoders.test');
  await dialog.getByRole('button', { name: 'Send invitation' }).click();
  await expect(dialog).toBeHidden();
  await expect(main.getByText(/of 29$/)).toBeVisible();

  await main.getByRole('searchbox', { name: 'Search team members' }).fill('Bcoders Tester');
  await expect(bodyRows(page.getByRole('table', { name: 'Team members' }))).toHaveCount(1);
  await main.getByRole('button', { name: /Actions for Bcoders Tester/ }).click();
  await page.getByRole('menuitem', { name: /remove/i }).click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: /remove/i }).click();
  await expect(confirm).toBeHidden();
  await main.getByRole('searchbox', { name: 'Search team members' }).fill('');
  await expect(main.getByText('1–8 of 28')).toBeVisible();
  expect(log.pageErrors).toEqual([]);
  await context.close();
});
