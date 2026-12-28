// Flow: the seven dashboards with every widget failing (?fail=all) and with
// every widget empty (?empty=all), and the CSV export on /analytics.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

// Number of widgets per dashboard (audit 0.2.0: 7, 6, 6, 6, 7, 5, 6 alerts with ?fail=all).
const WIDGETS = { '/': 7, '/analytics': 6, '/ai': 6, '/crm': 6, '/marketing': 7, '/saas': 5, '/stocks': 6 };

for (const [route, widgets] of Object.entries(WIDGETS)) {
  test(`dashboard ${route} · ?fail=all shows ${widgets} alerts, each with Retry`, async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP);
    await load(page, `${route}?fail=all`, { settle: 1500 });
    const main = page.getByRole('main');
    await expect(main.getByRole('alert')).toHaveCount(widgets);
    await expect(main.getByRole('alert').getByRole('button', { name: 'Retry' })).toHaveCount(widgets);
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    // A widget that failed is contained: the page itself did not crash.
    expect(log.pageErrors).toEqual([]);
    await context.close();
  });

  test(`dashboard ${route} · ?empty=all shows empty states and no alerts`, async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP);
    await load(page, `${route}?empty=all`, { settle: 1500 });
    const main = page.getByRole('main');
    await expect(main.getByRole('alert')).toHaveCount(0);
    // Every empty widget says so in words ("No visits in this period", "Nothing to show…").
    const empties = await main.getByText(/^(No|Nothing)\b/).count();
    test.info().annotations.push({ type: 'observed', description: `${empties} empty-state texts for ${widgets} widgets` });
    expect(empties).toBeGreaterThanOrEqual(widgets);
    expect(log.pageErrors).toEqual([]);
    await context.close();
  });
}

test('dashboard /analytics · Export downloads visitors.csv with the chart data', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP, { acceptDownloads: true });
  await load(page, '/analytics', { settle: 1500 });
  const download = page.waitForEvent('download');
  await page.getByRole('main').getByRole('button', { name: 'Export' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('visitors.csv');
  const lines = readFileSync(await file.path(), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  expect(lines[0]).toBe('Day,New visitors,Returning visitors');
  expect(lines.length).toBeGreaterThan(10);
  for (const line of lines.slice(1)) expect(line).toMatch(/^[^,]+,\d+,\d+$/);
  test.info().annotations.push({ type: 'observed', description: `${lines.length} lines; first data row "${lines[1]}"` });
  await context.close();
});
