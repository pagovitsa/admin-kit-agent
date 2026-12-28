// Flow: invoices. Add and remove a line, percent and fixed discount, totals,
// and a real PDF (Chromium's print pipeline) for Payment and Business.
import { test, expect } from '@playwright/test';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open, squash } from '../../../lib/browser.mjs';
import { expectedTotals, form, item, previewRows, printToPdf, totals, typeInto } from '../../../lib/invoice.mjs';

test('invoice payment · add and remove a line', async ({ browser }) => {
  const { context, page, log } = await open(browser, DESKTOP);
  await load(page, '/invoice/payment');
  expect(await previewRows(page)).toHaveLength(3);
  const before = await totals(page);
  await form(page).getByRole('button', { name: 'Add item' }).click();
  await expect(item(page, 4)).toBeVisible();
  await item(page, 4).getByRole('textbox', { name: 'Description' }).fill('Bcoders QA line');
  await typeInto(page, item(page, 4).getByRole('textbox', { name: 'Unit price' }), '100');
  await expect.poll(async () => (await previewRows(page)).length).toBe(4);
  expect((await previewRows(page))[3]).toMatchObject({ description: 'Bcoders QA line', value: 100 });
  expect((await totals(page)).subtotal).toBe(before.subtotal + 100);
  await item(page, 4).getByRole('button', { name: /^Remove item 4/ }).click();
  await expect(item(page, 4)).toHaveCount(0);
  expect(await previewRows(page)).toHaveLength(3);
  expect((await totals(page)).total).toBe(before.total);
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('invoice payment · percent and fixed discount give the right totals', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await load(page, '/invoice/payment');
  const rows = (await previewRows(page)).map((r) => r.value);
  expect(rows).toEqual([4800, 1440, 1300]);
  // 10% (default), tax 20%.
  expect(await totals(page)).toMatchObject(expectedTotals(rows, { taxRate: 0.2, discountPercent: 0.1 }));
  expect((await totals(page)).total).toBe(8143.2);
  // 15%.
  await typeInto(page, form(page).getByRole('textbox', { name: 'Discount', exact: true }), '15');
  expect(await totals(page)).toMatchObject(expectedTotals(rows, { taxRate: 0.2, discountPercent: 0.15 }));
  expect((await totals(page)).total).toBe(7690.8);
  // Fixed $100.
  await form(page).getByRole('radiogroup', { name: 'Discount type' }).getByText('Fixed amount', { exact: true }).click();
  await typeInto(page, form(page).getByRole('textbox', { name: 'Discount', exact: true }), '100');
  expect(await totals(page)).toMatchObject(expectedTotals(rows, { taxRate: 0.2, discountFixed: 100 }));
  expect((await totals(page)).total).toBe(8928);
  await context.close();
});

for (const [kind, expectedTotal] of [
  ['payment', 8143.2],
  ['business', 16164],
]) {
  test(`invoice ${kind} · the printed PDF is one A4 page with the lines and the total`, async ({ browser }) => {
    const { context, page } = await open(browser, DESKTOP);
    await load(page, `/invoice/${kind}`);
    const rows = await previewRows(page);
    const t = await totals(page);
    expect(t.total).toBe(expectedTotal);
    const pdf = await printToPdf(page);
    test.info().annotations.push({ type: 'observed', description: `${pdf.pages} page(s), ${pdf.bytes} bytes` });
    expect(pdf.pages).toBe(1);
    const text = squash(pdf.text);
    expect(text).toContain(squash(t.shown.total));
    expect(text).toContain(squash(t.shown.subtotal));
    for (const row of rows) {
      expect(text, row.description).toContain(squash(row.description));
      expect(text, row.amount).toContain(squash(row.amount));
    }
    // Only the invoice is printed: no form controls, no app chrome.
    expect(text).not.toContain('Addmember');
    expect(text).not.toContain(squash('Print / Save PDF'));
    expect(text).not.toContain(squash('Add item'));
    await context.close();
  });
}
