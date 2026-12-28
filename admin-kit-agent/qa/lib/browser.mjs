// Opening pages the same way everywhere: a fresh context per load (cold cache,
// like a first visit), listeners attached before navigation.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { AXE_TAGS, BASE_URL, DESKTOP } from './config.mjs';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
export const AXE_VERSION = require('axe-core/package.json').version;

export const HYDRATION = /hydrat|did not match|does not match server|Minified React error #(418|419|421|422|423|425)\b/i;

/**
 * Opens a context and a page for one condition. `log` collects everything the
 * page says from before the first request.
 */
export async function open(browser, condition = {}, extra = {}) {
  const c = { ...DESKTOP, theme: 'light', ...condition };
  const context = await browser.newContext({
    baseURL: BASE_URL,
    viewport: { width: c.width, height: c.height },
    locale: c.locale,
    timezoneId: c.timezoneId,
    reducedMotion: c.reducedMotion,
    colorScheme: c.theme,
    ...extra,
  });
  // next-themes reads this key before first paint.
  await context.addInitScript((theme) => {
    try {
      if (!localStorage.getItem('theme')) localStorage.setItem('theme', theme);
    } catch {}
  }, c.theme);
  const page = await context.newPage();
  const log = watch(page);
  return { context, page, log, condition: c };
}

/** Attach listeners to a page. Call before navigating. */
export function watch(page) {
  const log = { consoleErrors: [], pageErrors: [], hydrationErrors: [], failedRequests: [] };
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text().slice(0, 500);
    log.consoleErrors.push({ text, url: m.location()?.url ?? '' });
    if (HYDRATION.test(text)) log.hydrationErrors.push(text);
  });
  page.on('pageerror', (e) => {
    const text = String(e?.message ?? e).slice(0, 500);
    log.pageErrors.push(text);
    if (HYDRATION.test(text)) log.hydrationErrors.push(text);
  });
  page.on('requestfailed', (r) => {
    const error = r.failure()?.errorText ?? 'failed';
    // A navigation away cancels in-flight prefetches: that is the browser, not the app.
    if (error === 'net::ERR_ABORTED') return;
    log.failedRequests.push({ url: r.url(), error });
  });
  page.on('response', (r) => {
    if (r.status() >= 400) log.failedRequests.push({ url: r.url(), status: r.status() });
  });
  return log;
}

/** Load a route and wait until the app has hydrated and gone quiet. */
export async function load(page, route, { settle = 400 } = {}) {
  const response = await page.goto(route, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await quietDom(page);
  await page.waitForTimeout(settle);
  return response;
}

/**
 * Wait until the DOM has stopped changing for half a second (sample data in the
 * kit arrives after a simulated delay, so "load" is not "ready"). Gives up after
 * 8 s: a page with a clock never goes fully quiet.
 */
export async function quietDom(page, quietMs = 500, maxMs = 8000) {
  await page.evaluate(
    ([quiet, max]) =>
      new Promise((resolve) => {
        let timer = setTimeout(done, quiet);
        const observer = new MutationObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(done, quiet);
        });
        const limit = setTimeout(done, max);
        function done() {
          clearTimeout(timer);
          clearTimeout(limit);
          observer.disconnect();
          resolve();
        }
        observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      }),
    [quietMs, maxMs],
  );
}

/** Text with every space removed: PDF text extraction puts spaces inside "$ 1,250.00". */
export const squash = (s) => norm(s).replace(/ /g, '');

/**
 * Wait for transitions and one-shot animations to finish, so that axe measures
 * the colours the page ends up with, not a frame of a fade-in. Endless
 * animations (spinners) are left alone. Gives up after 3 s.
 */
export async function settleAnimations(page) {
  await page.evaluate(() => {
    const finite = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
    return Promise.race([
      Promise.all(finite.map((a) => a.finished.catch(() => {}))),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
  });
}

export async function runAxe(page, options = {}) {
  await settleAnimations(page);
  await page.evaluate(axeSource);
  return page.evaluate(
    async ({ tags, rules }) => {
      const runOnly = rules ? { type: 'rule', values: rules } : { type: 'tag', values: tags };
      const r = await window.axe.run(document, { runOnly });
      return r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        count: v.nodes.length,
        nodes: v.nodes.slice(0, 8).map((n) => ({
          target: n.target.join(' '),
          html: n.html.slice(0, 300),
          text: (document.querySelector(n.target[0])?.innerText ?? '').trim().slice(0, 80),
          why: (n.failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 400),
        })),
      }));
    },
    { tags: AXE_TAGS, rules: options.rules ?? null },
  );
}

/** Real horizontal scroll: ask the window to scroll sideways and read where it is. */
export async function scrollX(page) {
  return page.evaluate(() => {
    const y = window.scrollY;
    window.scrollTo({ left: 2000, top: y, behavior: 'instant' });
    const x = window.scrollX;
    window.scrollTo({ left: 0, top: y, behavior: 'instant' });
    return x;
  });
}

export async function themeState(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    return {
      dark: html.classList.contains('dark'),
      htmlClass: html.className,
      stored: localStorage.getItem('theme'),
      background: getComputedStyle(document.body).backgroundColor,
    };
  });
}

/** Text of a PDF, pages joined, whitespace collapsed. */
export async function pdfText(buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, verbosity: 0 }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    pages.push(content.items.map((item) => item.str + (item.hasEOL ? '\n' : '')).join(' '));
  }
  await doc.destroy();
  return { pages: doc.numPages, text: norm(pages.join('\n')) };
}

/** Collapse all kinds of spaces (PDF text and Intl output use NBSP, narrow NBSP…). */
export const norm = (s) => String(s).replace(/[\s\u00a0\u202f\u2009]+/g, ' ').trim();

/**
 * Reads an amount the interface shows ("$1,250.00", "1.250,00 €", "−$754.00").
 * Displayed currency always has two decimals, so the last separator followed by
 * two digits is the decimal mark, whatever the locale.
 */
export function parseShownMoney(text) {
  const s = norm(text);
  const negative = /[-−]/.test(s);
  const m = s.match(/\d[\d.,\s'’]*/);
  if (!m) return NaN;
  const digits = m[0].replace(/[\s'’]/g, '');
  const dec = digits.match(/[.,](\d{2})$/);
  const whole = (dec ? digits.slice(0, -3) : digits).replace(/[.,]/g, '');
  const value = Number(whole + (dec ? '.' + dec[1] : ''));
  return negative ? -value : value;
}
