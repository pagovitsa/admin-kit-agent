// Suite b: one group of tests per finding of the 0.2.0 audit, named by its id.
// On 0.2.0 each finding has failing tests here: that is the proof they detect
// the defect. Tests marked "(control)", and the Κ1 cases written the English
// way (12.50, 1,234.56), pass on 0.2.0 too: they are the neighbouring behaviour
// that must keep working after the fix.
import { test, expect } from '@playwright/test';
import { CONDITIONS, DESKTOP, MOBILE } from '../../lib/config.mjs';
import { load, open, parseShownMoney, runAxe, squash } from '../../lib/browser.mjs';
import {
  expectedTotals,
  form,
  pasteInto,
  preview,
  previewRows,
  printButton,
  printToPdf,
  stubPrint,
  totals,
  typeInto,
  unitPrice,
  visiblyInvalid,
} from '../../lib/invoice.mjs';

const note = (description) => test.info().annotations.push({ type: 'observed', description });
const cond = (c) => `${c.width} ${c.theme}`;

// ───────────────────────────── Κ1 ─────────────────────────────
// An amount typed or pasted with a decimal comma must be read correctly or be
// rejected visibly. It must never be multiplied by 100 without a word.
const AMOUNTS = [
  ['12,50', 12.5],
  ['12.50', 12.5],
  ['1.234,56', 1234.56],
  ['1,234.56', 1234.56],
  ['0,01', 0.01],
  ['100,00', 100],
];
const LOCALES = [
  { ...MOBILE, width: 1280, locale: 'el-GR', timezoneId: 'Europe/Athens' },
  { ...DESKTOP, locale: 'en-US', timezoneId: 'America/New_York' },
];
const METHODS = { type: typeInto, paste: pasteInto };
const clipboard = { permissions: ['clipboard-read', 'clipboard-write'] };

test.describe('Κ1 decimal separator', () => {
  for (const locale of LOCALES) {
    for (const [method, enter] of Object.entries(METHODS)) {
      for (const [text, expected] of AMOUNTS) {
        test(`Κ1 · invoice unit price · ${locale.locale} · ${method} · ${text}`, async ({ browser }) => {
          const { context, page } = await open(browser, locale, clipboard);
          await load(page, '/invoice/payment');
          const field = unitPrice(page, 1);
          const before = await previewRows(page);
          await enter(page, field, text);
          const shown = await field.inputValue();
          const invalid = await visiblyInvalid(field);
          const rows = await previewRows(page);
          const t = await totals(page);
          note(`field "${shown}", invalid ${invalid}, row amount ${rows[0].amount}, total due ${t.shown.total}`);
          if (invalid) {
            // Rejected with a visible mark: acceptable. The invoice must not carry a wrong amount meanwhile.
            expect([before[0].value, expected], 'amount on the invoice while the entry is rejected').toContain(rows[0].value);
          } else {
            expect(parseShownMoney(shown), `"${text}" must be read as ${expected} (or be rejected visibly)`).toBe(expected);
            // Quantity of item 1 is 1, so its amount equals the unit price.
            expect(rows[0].value, 'amount of item 1 in the preview').toBe(expected);
            const want = expectedTotals(rows.map((r) => r.value), { taxRate: 0.2, discountPercent: 0.1 });
            expect(rows.slice(1).map((r) => r.value), 'other rows unchanged').toEqual(before.slice(1).map((r) => r.value));
            expect({ subtotal: t.subtotal, total: t.total }).toEqual({ subtotal: want.subtotal, total: want.total });
          }
          await context.close();
        });

        test(`Κ1 · form-elements money field · ${locale.locale} · ${method} · ${text}`, async ({ browser }) => {
          const { context, page } = await open(browser, locale, clipboard);
          await load(page, '/form-elements');
          // The EUR "Unit price" NumberField of the "Number field" demo (default 129.50).
          const field = page.getByRole('textbox', { name: 'Unit price' });
          await enter(page, field, text);
          const shown = await field.inputValue();
          const invalid = await visiblyInvalid(field);
          note(`field "${shown}", invalid ${invalid}`);
          if (!invalid) {
            expect(parseShownMoney(shown), `"${text}" must be read as ${expected} (or be rejected visibly)`).toBe(expected);
          }
          await context.close();
        });
      }

      test(`Κ1 · invoice unit price · ${locale.locale} · ${method} · at least one notation of 12½ is accepted`, async ({ browser }) => {
        // Guards against a "fix" that rejects everything.
        const { context, page } = await open(browser, locale, clipboard);
        const accepted = [];
        for (const text of ['12,50', '12.50']) {
          await load(page, '/invoice/payment');
          await enter(page, unitPrice(page, 1), text);
          const rows = await previewRows(page);
          if (rows[0].value === 12.5 && !(await visiblyInvalid(unitPrice(page, 1)))) accepted.push(text);
        }
        note(`accepted as 12.50: ${accepted.join(' and ') || 'none'}`);
        expect(accepted.length).toBeGreaterThan(0);
        await context.close();
      });
    }

    test(`Κ1 · invoice PDF agrees with the entry · ${locale.locale} · 12,50`, async ({ browser }) => {
      const { context, page } = await open(browser, locale);
      await load(page, '/invoice/payment');
      const field = unitPrice(page, 1);
      await typeInto(page, field, '12,50');
      const invalid = await visiblyInvalid(field);
      const rows = await previewRows(page);
      const t = await totals(page);
      const pdf = await printToPdf(page);
      note(`invalid ${invalid}, row amount ${rows[0].amount}, total due ${t.shown.total}, PDF ${pdf.pages} page(s) ${pdf.bytes} bytes`);
      // What is printed is what is shown…
      expect(squash(pdf.text), 'PDF contains the total shown on screen').toContain(squash(t.shown.total));
      expect(squash(pdf.text), 'PDF contains the amount of item 1').toContain(squash(rows[0].amount));
      // …and what is shown is right: 12.50 accepted, or the entry rejected and the original 4,800.00 kept.
      const want = invalid ? 8143.2 : expectedTotals([12.5, 1440, 1300], { taxRate: 0.2, discountPercent: 0.1 }).total;
      expect(t.total, 'total due').toBe(want);
      expect(squash(pdf.text), '12,50 must not be printed as 1,250.00').not.toContain('1,250.00');
      await context.close();
    });
  }
});

// ───────────────────────────── Σ1 ─────────────────────────────
// NOTE: the mismatch needs a server whose ICU writes the time as "9:30<U+202F>AM"
// (Node 20 and 24 do, Node 26 does not) while Chromium writes a plain space. The
// page is prerendered, so what counts is the Node that ran `next build`.
test.describe('Σ1 hydration on /form-elements', () => {
  for (const c of CONDITIONS) {
    test(`Σ1 · /form-elements cold load has no hydration error · ${cond(c)}`, async ({ browser }) => {
      const { context, page, log } = await open(browser, c);
      await load(page, '/form-elements', { settle: 1000 });
      note(`page errors: ${log.pageErrors.map((e) => e.slice(0, 120)).join(' | ') || 'none'}`);
      expect(log.hydrationErrors).toEqual([]);
      expect(log.pageErrors).toEqual([]);
      await context.close();
    });
  }

  test('Σ1 · time fields keep their segments and stay editable (control)', async ({ browser }) => {
    const { context, page } = await open(browser, DESKTOP);
    await load(page, '/form-elements');
    const opens = page.getByRole('group', { name: 'Opens at' });
    const hour = opens.getByRole('spinbutton', { name: /hour/ });
    await expect(hour).toBeVisible();
    await expect(opens.getByRole('spinbutton', { name: /minute/ })).toBeVisible();
    await expect(opens.getByRole('spinbutton', { name: /AM\/PM/i })).toBeVisible();
    const before = await hour.getAttribute('aria-valuenow');
    await hour.focus();
    await page.keyboard.press('ArrowUp');
    expect(await hour.getAttribute('aria-valuenow')).not.toBe(before);
    await context.close();
  });
});

// ───────────────────────────── Σ2 ─────────────────────────────
test.describe('Σ2 hydration on /ui-elements/tabs', () => {
  for (const c of CONDITIONS) {
    test(`Σ2 · /ui-elements/tabs cold load has no hydration error · ${cond(c)}`, async ({ browser }) => {
      const { context, page, log } = await open(browser, c);
      await load(page, '/ui-elements/tabs', { settle: 1000 });
      note(`page errors: ${log.pageErrors.map((e) => e.slice(0, 120)).join(' | ') || 'none'}`);
      expect(log.hydrationErrors).toEqual([]);
      expect(log.pageErrors).toEqual([]);
      await context.close();
    });
  }

  test('Σ2 · seven tablists, each with one selected tab and its panel; ArrowRight moves selection in place', async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP);
    await load(page, '/ui-elements/tabs', { settle: 1000 });
    const lists = page.getByRole('main').getByRole('tablist');
    await expect(lists).toHaveCount(7);
    const pairs = await lists.evaluateAll((els) =>
      els.map((list) => {
        const selected = [...list.querySelectorAll('[role="tab"][aria-selected="true"]')];
        const tab = selected[0];
        const panel = tab ? document.getElementById(tab.getAttribute('aria-controls') || '') : null;
        return {
          name: list.getAttribute('aria-label'),
          selected: selected.length,
          tab: tab?.textContent.trim(),
          panelIsTabpanel: panel?.getAttribute('role') === 'tabpanel',
          panelNamedByTab: !!panel && !!tab && (panel.getAttribute('aria-labelledby') || '').split(/\s+/).includes(tab.id),
          panelVisible: !!panel && panel.getClientRects().length > 0,
        };
      }),
    );
    note(JSON.stringify(pairs.map((p) => `${p.name}: ${p.tab}`)));
    for (const p of pairs) {
      expect(p, p.name).toMatchObject({ selected: 1, panelIsTabpanel: true, panelNamedByTab: true, panelVisible: true });
    }
    // Arrow key in the first group; the tablist element must be the same node afterwards.
    const first = lists.first();
    await first.evaluate((el) => (el.__sameNode = true));
    await first.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(first.getByRole('tab', { selected: true })).toHaveText('Activity');
    await expect(first.getByRole('tab', { selected: true })).toBeFocused();
    await expect(page.getByRole('tabpanel', { name: 'Activity' }).first()).toBeVisible();
    expect(await first.evaluate((el) => el.__sameNode === true), 'tablist was not re-created').toBe(true);
    // The cold load itself must have been clean: a tree that React re-created after a mismatch does not count.
    expect(log.hydrationErrors).toEqual([]);
    await context.close();
  });
});

// ───────────────────────────── Σ7 ─────────────────────────────
const INVOICES = ['payment', 'business'];
const dateField = (page, name) => form(page).getByRole('group', { name, exact: true });
async function readDate(page, name) {
  const g = dateField(page, name);
  const part = async (p) => Number(await g.getByRole('spinbutton', { name: new RegExp(`^${p}`) }).getAttribute('aria-valuenow'));
  return { month: await part('month'), day: await part('day'), year: await part('year') };
}
async function typeDate(page, name, { month, day, year }) {
  const g = dateField(page, name);
  await g.getByRole('spinbutton', { name: /^month/ }).click();
  await page.keyboard.type(String(month).padStart(2, '0') + String(day).padStart(2, '0') + String(year), { delay: 30 });
  await page.keyboard.press('Tab');
}
const invalidDate = (page, name) =>
  dateField(page, name).evaluate(
    (g) =>
      g.matches('[aria-invalid="true"], [data-invalid]') ||
      !!g.querySelector('[aria-invalid="true"]') ||
      !!g.closest('[data-invalid]'),
  );
const stamp = (d) => d.year * 10000 + d.month * 100 + d.day;

test.describe('Σ7 due date before issue date', () => {
  for (const kind of INVOICES) {
    test(`Σ7 · ${kind} · due date before issue date is invalid and cannot be printed`, async ({ browser }) => {
      const { context, page } = await open(browser, DESKTOP);
      await load(page, `/invoice/${kind}`);
      const printCalls = await stubPrint(page);
      // The audit's steps: raise the year of the issue date by one, leave the field.
      await dateField(page, 'Issue date').getByRole('spinbutton', { name: /^year/ }).focus();
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Tab');
      const issue = await readDate(page, 'Issue date');
      const due = await readDate(page, 'Due date');
      const invalid = await invalidDate(page, 'Due date');
      const button = printButton(page);
      const disabled = (await button.isDisabled()) || (await button.getAttribute('aria-disabled')) === 'true';
      if (!disabled) await button.click();
      const calls = await printCalls();
      note(`issue ${JSON.stringify(issue)}, due ${JSON.stringify(due)}, due marked invalid ${invalid}, print disabled ${disabled}, window.print calls ${calls}`);
      expect(stamp(due)).toBeLessThan(stamp(issue));
      expect(invalid, 'Due date marked invalid').toBe(true);
      expect(disabled).toBe(true);
      expect(calls, 'window.print() must not run').toBe(0);
      await expect(preview(page).getByRole('table')).toHaveCount(0);
      const pdf = await printToPdf(page);
      expect(pdf.text).toContain('This invoice cannot be printed yet');
      expect(pdf.text).not.toContain('Total due');
      await context.close();
    });

    for (const [label, shift] of [
      ['same day as', 0],
      ['after', 1],
    ]) {
      test(`Σ7 · ${kind} · due date ${label} the issue date is valid and prints (control)`, async ({ browser }) => {
        const { context, page } = await open(browser, DESKTOP);
        await load(page, `/invoice/${kind}`);
        const printCalls = await stubPrint(page);
        const issue = await readDate(page, 'Issue date');
        await typeDate(page, 'Due date', { ...issue, year: issue.year + shift });
        expect(await readDate(page, 'Due date')).toEqual({ ...issue, year: issue.year + shift });
        expect(await invalidDate(page, 'Due date')).toBe(false);
        await printButton(page).click();
        expect(await printCalls()).toBe(1);
        await context.close();
      });
    }
  }
});

// ───────────────────────────── Σ8 ─────────────────────────────
test.describe('Σ8 date segment size', () => {
  for (const kind of INVOICES) {
    for (const c of CONDITIONS) {
      test(`Σ8 · /invoice/${kind} · date segments are at least 24×24, no target-size violation · ${cond(c)}`, async ({ browser }) => {
        const { context, page } = await open(browser, c);
        await load(page, `/invoice/${kind}`);
        const sizes = await form(page)
          .getByRole('spinbutton')
          .evaluateAll((els) =>
            els.map((el) => {
              const r = el.getBoundingClientRect();
              return { name: el.getAttribute('aria-label'), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
            }),
          );
        expect(sizes.length).toBeGreaterThanOrEqual(6);
        const small = sizes.filter((s) => s.w < 24 || s.h < 24);
        const axe = (await runAxe(page, { rules: ['target-size'] })).flatMap((v) => v.nodes.map((n) => n.target));
        note(`segments below 24×24: ${small.map((s) => `${s.name} ${s.w}×${s.h}`).join('; ') || 'none'}; axe target-size nodes: ${axe.length}`);
        expect.soft(small, 'segments smaller than 24×24').toEqual([]);
        expect.soft(axe, 'axe target-size').toEqual([]);
        await context.close();
      });
    }
  }
});

// ───────────────────────────── Μ4 ─────────────────────────────
test.describe('Μ4 header names', () => {
  for (const c of CONDITIONS) {
    test(`Μ4 · no label-content-name-mismatch in the header · ${cond(c)}`, async ({ browser }) => {
      const { context, page } = await open(browser, c);
      await load(page, '/');
      const nodes = (await runAxe(page, { rules: ['label-content-name-mismatch'] })).flatMap((v) => v.nodes);
      note(`nodes: ${nodes.map((n) => n.html.match(/aria-label="[^"]*"/)?.[0] ?? n.target).join('; ') || 'none'}`);
      expect(nodes.map((n) => n.target)).toEqual([]);
      // The meaningful names stay (audit: keep "Search pages" and the full name).
      await expect(page.getByRole('banner').getByRole('button', { name: /search pages/i })).toBeVisible();
      await expect(page.getByRole('banner').getByRole('button', { name: /Alex Morgan/ })).toBeVisible();
      await context.close();
    });
  }
});

// ───────────────────────────── Μ5 ─────────────────────────────
// The scroller is the nearest ancestor of the table that scrolls sideways.
const scroller = (table) =>
  table.evaluateHandle((el) => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(n).overflowX)) return n;
    }
    return null;
  });
const scrollerState = (handle) =>
  handle.evaluate((n) => ({
    overflows: n.scrollWidth > n.clientWidth + 1,
    clientWidth: n.clientWidth,
    scrollWidth: n.scrollWidth,
    tabIndex: n.tabIndex,
    hasTabindexAttr: n.hasAttribute('tabindex'),
    name: n.getAttribute('aria-label') || (n.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim(),
    role: n.getAttribute('role'),
  }));

test.describe('Μ5 scrollable table region', () => {
  for (const theme of ['light', 'dark']) {
    test(`Μ5 · /pricing-tables at 375: the comparison table scrolls with the keyboard · ${theme}`, async ({ browser }) => {
      const { context, page } = await open(browser, { ...MOBILE, theme });
      await load(page, '/pricing-tables');
      const table = page.getByRole('table', { name: 'Features included in each plan' });
      const box = await scroller(table);
      const state = await scrollerState(box);
      const axe = (await runAxe(page, { rules: ['scrollable-region-focusable'] })).flatMap((v) => v.nodes.map((n) => n.target));
      note(`scroller ${state.clientWidth}px for ${state.scrollWidth}px, tabIndex ${state.tabIndex}, name "${state.name}", axe nodes ${axe.length}`);
      expect(state.overflows, 'the table is wider than its region at 375').toBe(true);
      expect.soft(axe, 'axe scrollable-region-focusable').toEqual([]);
      expect.soft(state.tabIndex, 'region is a tab stop').toBe(0);
      expect.soft(state.name, 'region has a name').not.toBe('');
      await box.evaluate((n) => n.focus());
      expect.soft(await box.evaluate((n) => document.activeElement === n), 'region takes focus').toBe(true);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => box.evaluate((n) => n.scrollLeft), { message: 'ArrowRight scrolls the region' }).toBeGreaterThan(0);
      await context.close();
    });
  }

  for (const route of ['/tables/basic-tables', '/pricing-tables']) {
    for (const c of CONDITIONS) {
      test(`Μ5 · ${route}: no scrollable-region-focusable violation, no extra tab stop on tables that fit · ${cond(c)}`, async ({ browser }) => {
        const { context, page } = await open(browser, c);
        await load(page, route);
        const axe = (await runAxe(page, { rules: ['scrollable-region-focusable'] })).flatMap((v) => v.nodes.map((n) => n.target));
        const states = [];
        for (const table of await page.getByRole('main').getByRole('table').all()) {
          const box = await scroller(table);
          if (await box.evaluate((n) => n === null)) continue;
          states.push(await scrollerState(box));
        }
        const extra = states.filter((s) => !s.overflows && s.hasTabindexAttr && s.tabIndex === 0);
        note(`${states.length} table regions, ${states.filter((s) => s.overflows).length} overflow, axe nodes ${axe.length}, extra tab stops ${extra.length}`);
        expect.soft(axe, 'axe scrollable-region-focusable').toEqual([]);
        expect.soft(extra, 'tables that fit must not add a tab stop').toEqual([]);
        await context.close();
      });
    }
  }
});

// ───────────────────────────── Μ8 ─────────────────────────────
test.describe('Μ8 unexpected 404s', () => {
  test('Μ8 · the site icon exists (no 404 for the favicon)', async ({ browser, request }) => {
    const { context, page } = await open(browser, DESKTOP);
    await load(page, '/');
    // Headless Chromium does not fetch the icon by itself, so ask for what a browser would:
    // every <link rel="icon"> of the page, or /favicon.ico when there is none.
    const declared = await page.locator('link[rel~="icon"]').evaluateAll((links) => links.map((l) => l.href));
    const urls = declared.length ? declared : ['/favicon.ico'];
    const answers = [];
    for (const url of urls) answers.push({ url, status: (await request.get(url)).status() });
    note(JSON.stringify(answers));
    for (const a of answers) expect(a.status, a.url).toBe(200);
    await context.close();
  });

  test('Μ8 · /ui-elements/avatars shows the initials fallback without a network 404', async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP);
    await load(page, '/ui-elements/avatars', { settle: 1000 });
    note(`failed requests: ${JSON.stringify(log.failedRequests)}`);
    const broken = page.getByRole('img', { name: 'Broken image example' });
    await expect(broken).toBeVisible();
    await expect(broken, 'initials of "Broken image example"').toContainText('BE');
    expect(log.failedRequests, 'requests that failed').toEqual([]);
    expect(log.consoleErrors).toEqual([]);
    await context.close();
  });
});

// Mixed edits on one draft catch stale parser state that fresh-page examples cannot.
for (const locale of LOCALES) {
  test(`Κ1 · ${locale.locale} · repeated edits, Enter, click-away, ambiguous and negative prices`, async ({ browser }) => {
    const { context, page, log } = await open(browser, locale, clipboard);
    try {
      await load(page, '/invoice/payment');
      const field = unitPrice(page, 1);
      const replace = async (text) => {
        await field.click();
        await field.press('ControlOrMeta+A');
        await field.pressSequentially(text, { delay: 12 });
      };
      for (const [text, expected] of [['0.01', 0.01], ['100', 100], ['100,00', 100], ['12,50', 12.5]]) {
        await replace(text);
        if (text.includes(',')) await field.press('Enter');
        else await page.getByRole('heading', { level: 1 }).click();
        await expect.poll(async () => (await previewRows(page))[0]?.value, { message: text }).toBe(expected);
        await expect(printButton(page)).toBeEnabled();
      }

      for (const text of ['1,234', '1.234', '-12,50', 'bad', '1.2.3']) {
        await pasteInto(page, field, text);
        await expect(field).toHaveAttribute('aria-invalid', 'true');
        await expect(printButton(page)).toBeDisabled();
        await expect(preview(page).getByRole('table')).toHaveCount(0);
        await field.focus();
        await field.press('Escape');
        await expect(printButton(page)).toBeEnabled();
        await expect.poll(async () => (await previewRows(page))[0]?.value).toBe(12.5);
      }
      expect(log.pageErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// 0.3.1: verify both print paths and the editing state before blur.
for (const kind of INVOICES) {
  for (const label of ['Issue date', 'Due date']) {
    test(`A1 · ${kind} · ${label} · partial segments block preview and PDF until restored`, async ({browser}) => {
      const {context,page}=await open(browser,DESKTOP)
      try {
        await load(page,'/invoice/'+kind)
        const original=await readDate(page,label)
        const group=dateField(page,label)
        for(const part of ['day','month','year']){
          const segment=group.getByRole('spinbutton',{name:new RegExp('^'+part)})
          const digits=String(original[part]).padStart(part==='year'?4:2,'0')
          await segment.focus()
          for(let index=0;index<digits.length && !(await segment.evaluate(el=>el.hasAttribute('data-placeholder')));index++) await page.keyboard.press('Backspace')
          await page.keyboard.press('Tab')
          await page.getByRole('heading',{level:1}).click()
          await expect(segment).toHaveAttribute('data-placeholder',/.*/)
          await expect(printButton(page)).toBeDisabled()
          await expect(preview(page).getByRole('table')).toHaveCount(0)
          const pdf=await printToPdf(page)
          expect(pdf.text).toContain('cannot be printed')
          expect(pdf.text).not.toContain('Subtotal')
          await segment.focus()
          await page.keyboard.type(digits,{delay:30})
          await page.keyboard.press('Tab')
          await expect(printButton(page)).toBeEnabled()
          expect(await readDate(page,label)).toEqual(original)
        }
      } finally {await context.close()}
    })
  }
  test(`A2 · ${kind} · uncommitted price cannot print the previous invoice`,async({browser})=>{
    const {context,page}=await open(browser,DESKTOP)
    try{
      await load(page,'/invoice/'+kind)
      const input=unitPrice(page,1)
      await input.fill('12,50')
      await expect(input).toBeFocused()
      await expect(preview(page).locator('table')).toBeHidden()
      const pending=await printToPdf(page)
      expect(pending.text).toContain('Finish editing')
      expect(pending.text).not.toContain('Subtotal')
      const calls=await stubPrint(page)
      await printButton(page).click()
      expect(await calls()).toBe(1)
      expect((await previewRows(page))[0].unitPrice).toContain('12.50')
      expect((await printToPdf(page)).text).toContain('12.50')
      await input.fill('13,50')
      await input.press('Escape')
      await expect(preview(page).locator('table')).toBeVisible()
      expect((await previewRows(page))[0].unitPrice).toContain('12.50')
    } finally {await context.close()}
  })
  test(`A3 · ${kind} · clipboard footnotes cannot turn into amounts`,async({browser})=>{
    const {context,page}=await open(browser,DESKTOP,clipboard)
    try{
      await load(page,'/invoice/'+kind)
      const input=unitPrice(page,1)
      for(const value of ['1²','①②']){
        await pasteInto(page,input,value)
        await expect(input).toHaveAttribute('aria-invalid','true')
        await expect(printButton(page)).toBeDisabled()
      }
      await pasteInto(page,input,'12,50')
      await expect(printButton(page)).toBeEnabled()
      expect((await previewRows(page))[0].unitPrice).toContain('12.50')
    } finally {await context.close()}
  })
  test(`A4 · ${kind} · oversized invoice blocks printing and recovers`,async({browser})=>{
    const {context,page}=await open(browser,DESKTOP)
    try{
      await load(page,'/invoice/'+kind)
      const input=unitPrice(page,1)
      await input.fill('9999999999999.99')
      await input.press('Tab')
      await expect(printButton(page)).toBeDisabled()
      await expect(preview(page)).toContainText('Reduce the amounts')
      expect((await printToPdf(page)).text).not.toContain('Subtotal')
      await input.fill('99.99')
      await input.press('Tab')
      await expect(printButton(page)).toBeEnabled()
    } finally {await context.close()}
  })
}

for (const kind of INVOICES) {
  test(`0.3.2 · ${kind} · require explicit numbers and reject invisible joins`, async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP, clipboard);
    try {
      await load(page, '/invoice/' + kind);
      const input = unitPrice(page, 1);
      const print = printButton(page);
      for (const text of ['$', 'USD', '12\u200e50', '12\u206650\u2069']) {
        await pasteInto(page, input, text);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(print).toBeDisabled();
        await expect(preview(page).getByRole('table')).toHaveCount(0);
        await input.press('Escape');
        await expect(print).toBeEnabled();
      }
      for (const field of [input, form(page).getByRole('textbox', {name:'Quantity'}).first(), form(page).getByRole('textbox', {name:'Tax rate'}), form(page).getByRole('textbox', {name:'Discount', exact:true})]) {
        await field.fill('');
        await field.press('Tab');
        await expect(print).toBeDisabled();
        await field.fill('0');
        await field.press('Tab');
        await expect(print).toBeEnabled();
      }
      expect((await previewRows(page))[0].value).toBe(0);
      await pasteInto(page, input, '12,50');
      await expect(input).toHaveValue('$12.50');
      expect(log.pageErrors).toEqual([]);
    } finally { await context.close(); }
  });
}
