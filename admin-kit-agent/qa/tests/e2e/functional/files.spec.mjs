// Flow: file manager. Upload a local fixture (the list grows by one) and the
// type filters. The kit keeps files in memory only: this checks the list and
// its metadata, not storage.
import { test, expect } from '@playwright/test';
import path from 'node:path';
import { DESKTOP, QA_DIR } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

const count = (page) => page.getByRole('main').getByRole('status').filter({ hasText: /files in this view/ });

test('file manager · uploading a file adds it to the list', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/file-manager');
  await expect(count(page)).toHaveText('18 of 18 files in this view');
  await page.getByRole('main').getByRole('button', { name: 'Upload file' }).click();
  const dialog = page.getByRole('dialog', { name: 'Upload files' });
  const chooser = page.waitForEvent('filechooser');
  await dialog.getByRole('button', { name: 'Browse files' }).click();
  await (await chooser).setFiles(path.join(QA_DIR, 'fixtures', 'bcoders.pdf'));
  await expect(dialog.getByText('bcoders.pdf')).toBeVisible();
  await dialog.getByRole('button', { name: 'Upload', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(count(page)).toHaveText('19 of 19 files in this view');
  await page.getByRole('main').getByRole('searchbox', { name: 'Search files by name' }).fill('bcoders');
  const row = page.getByRole('main').getByRole('row', { name: /bcoders\.pdf/ });
  await expect(row).toBeVisible();
  // The fixture is 4 bytes long (0.2.0 writes it as "4 byte").
  const cells = (await row.getByRole('cell').allInnerTexts()).map((t) => t.trim());
  expect(cells.some((t) => /^4\s?(B|bytes?)$/i.test(t)), `size cell among ${JSON.stringify(cells)}`).toBe(true);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('file manager · type filters show 6 images, 5 documents, 3 videos, 4 audio files, 18 in all', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/file-manager');
  const tabs = page.getByRole('main').getByRole('tablist', { name: 'File type' });
  for (const [tab, n] of [['Image', 6], ['Doc', 5], ['Video', 3], ['Audio', 4], ['All', 18]]) {
    await tabs.getByRole('tab', { name: tab, exact: true }).click();
    await expect(tabs.getByRole('tab', { name: tab, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(count(page)).toHaveText(`${n} of 18 files in this view`);
  }
  await context.close();
});
