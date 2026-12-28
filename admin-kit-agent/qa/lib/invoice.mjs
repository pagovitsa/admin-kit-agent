// Shared helpers for the invoice builder (regression Κ1, Σ7, Σ8 and the invoice flow).
import { norm, parseShownMoney, pdfText } from './browser.mjs';

export const preview = (page) => page.getByRole('region', { name: 'Invoice preview' });
export const form = (page) => page.getByRole('form');
export const item = (page, n) => form(page).getByRole('group', { name: `Item ${n}`, exact: true });
export const unitPrice = (page, n) => item(page, n).getByRole('textbox', { name: 'Unit price' });
export const printButton = (page) => page.getByRole('button', { name: /^print/i });

/** Text of the <dd> that follows the <dt> with this label, in the preview. */
export async function previewTerm(page, label) {
  const dd = preview(page).locator(`xpath=.//dt[starts-with(normalize-space(.), "${label}")]/following-sibling::dd[1]`);
  return norm(await dd.first().innerText());
}

/** Amount column of the preview's item rows, as shown and as numbers. */
export async function previewRows(page) {
  const rows = preview(page).getByRole('table').locator('tbody tr');
  const out = [];
  for (const row of await rows.all()) {
    const cells = (await row.getByRole('cell').allInnerTexts()).map(norm);
    out.push({ description: cells[0], qty: cells[1], unitPrice: cells[2], amount: cells[3], value: parseShownMoney(cells[3]) });
  }
  return out;
}

export async function totals(page) {
  const [subtotal, discount, tax, total] = await Promise.all(
    ['Subtotal', 'Discount', 'Tax', 'Total due'].map((label) => previewTerm(page, label)),
  );
  return {
    shown: { subtotal, discount, tax, total },
    subtotal: parseShownMoney(subtotal),
    discount: Math.abs(parseShownMoney(discount)),
    tax: parseShownMoney(tax),
    total: parseShownMoney(total),
  };
}

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** What the totals must be for these row amounts. */
export function expectedTotals(rowValues, { taxRate, discountPercent = 0, discountFixed = 0 }) {
  const subtotal = round2(rowValues.reduce((a, b) => a + b, 0));
  const discount = round2(discountFixed || subtotal * discountPercent);
  const tax = round2((subtotal - discount) * taxRate);
  return { subtotal, discount, tax, total: round2(subtotal - discount + tax) };
}

/** Replace the content of a field by typing, then leave it. */
export async function typeInto(page, field, text) {
  await field.click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type(text, { delay: 20 });
  await page.keyboard.press('Tab');
}

/** Replace the content of a field by pasting from the real clipboard, then leave it. */
export async function pasteInto(page, field, text) {
  await page.evaluate((t) => navigator.clipboard.writeText(t), text);
  await field.click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.press('ControlOrMeta+V');
  await page.keyboard.press('Tab');
}

/**
 * Is the field visibly marked invalid? aria-invalid on the input, React Aria's
 * data-invalid on the field, or a visible error message the input points to.
 * NOTE (0.3.0): if the fix reports a rejected amount some other way, add it here.
 */
export async function visiblyInvalid(field) {
  return field.evaluate((el) => {
    if (el.getAttribute('aria-invalid') === 'true') return true;
    if (el.closest('[data-invalid]')) return true;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    return ids.some((id) => {
      const d = document.getElementById(id);
      return !!d && (d.getAttribute('role') === 'alert' || d.matches('[slot="errorMessage"], [data-slot="field-error"]')) && d.getClientRects().length > 0 && d.textContent.trim() !== '';
    });
  });
}

/** PDF of the page as the print dialog would produce it. */
export async function printToPdf(page) {
  const buffer = await page.pdf({ format: 'A4', printBackground: true });
  const { pages, text } = await pdfText(buffer);
  return { bytes: buffer.length, pages, text };
}

/** Count calls to window.print without opening a dialog. Call after load. */
export async function stubPrint(page) {
  await page.evaluate(() => {
    window.__printCalls = 0;
    window.print = () => {
      window.__printCalls += 1;
    };
  });
  return () => page.evaluate(() => window.__printCalls);
}
