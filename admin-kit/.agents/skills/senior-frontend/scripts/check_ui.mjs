#!/usr/bin/env node
// check_ui.mjs: open a page in Chromium and report what a reviewer would catch.
//
// Usage:
//   node check_ui.mjs <url> [options]
//
// Options:
//   --out DIR              where screenshots and report.json go (default ./.ui-check)
//   --json FILE            also write the JSON report to FILE
//   --widths 375,1280      viewport widths to load (default 375,1280)
//   --themes light,dark    colour schemes to load (default light,dark)
//   --theme-key KEY        localStorage key a theme switcher reads (default "theme",
//                          the next-themes convention). The script also emulates
//                          prefers-color-scheme, so a site with no switcher still
//                          gets both schemes.
//   --expect-status CODES  the status the page is SUPPOSED to answer with, e.g. 404
//                          when you are checking the not-found page (default: any 2xx)
//   --ci                   strict mode, see exit code 4
//   --allow-no-axe         with --ci: accept a run without axe-core (reported as not run)
//   --tabs 40              how many Tab presses the focus walk makes
//   --wait 1500            extra milliseconds to wait after load
//
// Every width is loaded in every theme. Listeners for console errors, uncaught
// page errors and failed requests are attached BEFORE navigation, so hydration
// errors of the first render are caught. For each load the report holds:
//   - HTTP status, final URL and redirect chain
//   - console errors, page errors, hydration errors (React #418/#423/#425 …)
//   - failed requests and sub-resources that answered 4xx/5xx
//   - real horizontal scroll: window.scrollTo(2000, 0), then window.scrollX
//   - which theme was actually applied (class and data-theme on <html>, colours)
//   - DOM heuristics: controls without a name, inputs without a label, images
//     without alt or size, clickable non-interactive elements, number of <h1>
//   - axe-core violations (tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa),
//     when axe-core can be resolved from the project or next to this script
//   - a full-page screenshot
// At the widest width (first theme) it also presses Tab repeatedly and lists
// each focus stop and whether it shows a visible focus indicator.
//
// Exit codes:
//   0  every load was checked and nothing below applies
//   1  usage error
//   2  a required tool is missing: Playwright or its browser; with --ci also
//      axe-core (unless --allow-no-axe). Nothing was checked.
//   3  a page was NOT checked: connection refused, timeout, or an unexpected
//      HTTP status (anything but 2xx, or anything but --expect-status).
//      An error page is not the page you meant to check.
//   4  only with --ci: every load was checked, but there were uncaught page
//      errors, console errors, failed resources, hydration errors, axe violations or real horizontal scroll.
// 3 wins over 4 when both apply. Without --ci the findings behind 4 are still
// in the report; they just do not change the exit code.
//
// Writes only inside --out (and --json). Prints the JSON report to stdout and a
// short human summary to stderr.

import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { auditDom, focusStop, themeState, scrollProbe } from './page-audit.mjs';

const EXIT = { OK: 0, USAGE: 1, TOOL_MISSING: 2, NOT_CHECKED: 3, FINDINGS: 4 };
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const HYDRATION =
  /hydrat|did not match|does not match server|Minified React error #(418|419|421|422|423|425)\b/i;
const USAGE =
  'Usage: node check_ui.mjs <http(s) url> [--out DIR] [--json FILE] [--widths 375,1280] ' +
  '[--themes light,dark] [--theme-key theme] [--expect-status 404] [--ci] [--allow-no-axe] ' +
  '[--tabs 40] [--wait 1500]';

const VALUE_OPTS = new Set(['out', 'json', 'widths', 'themes', 'theme-key', 'expect-status', 'tabs', 'wait']);
const FLAG_OPTS = new Set(['ci', 'allow-no-axe']);
const argv = process.argv.slice(2);
const opts = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) {
    positional.push(a);
    continue;
  }
  const name = a.slice(2);
  if (FLAG_OPTS.has(name)) opts[name] = true;
  else if (VALUE_OPTS.has(name) && argv[i + 1] !== undefined && !argv[i+1].startsWith('--')) opts[name] = argv[++i];
  else usage(`Unknown or incomplete option: ${a}`);
}
function usage(message) {
  if (message) console.error(message);
  console.error(USAGE);
  process.exit(EXIT.USAGE);
}

const url = positional[0];
if (!url || positional.length !== 1 || !/^https?:\/\//.test(url)) usage();
const outDir = path.resolve(opts.out ?? '.ui-check');
const widths = (opts.widths ?? '375,1280').split(',').map(Number);
const themes = (opts.themes ?? 'light,dark').split(',').map((t) => t.trim()).filter(Boolean);
const themeKey = opts['theme-key'] ?? 'theme';
const maxTabs = Number(opts.tabs ?? '40');
const wait = Number(opts.wait ?? '1500');
const ci = !!opts.ci;
let expected = null;
if (opts['expect-status'] !== undefined) {
  expected = opts['expect-status'].split(',').map(Number);
  if (expected.some((n) => !Number.isInteger(n) || n < 100 || n > 599)) usage('--expect-status takes HTTP status codes');
}
if (![wait, maxTabs].every(n => Number.isSafeInteger(n) && n >= 0)) usage('--tabs and --wait require nonnegative integers');
if (!widths.length || widths.some(n => !Number.isSafeInteger(n) || n <= 0) || !themes.length || themes.some((t) => t !== 'light' && t !== 'dark')) {
  usage('--widths takes positive numbers, --themes takes light and/or dark');
}
const statusOk = (status) => (expected ? expected.includes(status) : status >= 200 && status < 300);

// Tools are looked up in the project (cwd) first, then next to this script.
const bases = [path.join(process.cwd(), 'noop.js'), import.meta.url];
function load(name) {
  for (const base of bases) {
    try {
      return createRequire(base)(name);
    } catch {}
  }
  return null;
}
function loadAxe() {
  for (const base of bases) {
    try {
      const require = createRequire(base);
      return {
        source: readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'),
        version: require('axe-core/package.json').version,
      };
    } catch {}
  }
  return null;
}

const playwright = load('playwright') || load('@playwright/test');
if (!playwright) {
  console.error(
    'Playwright not found. Add it to the project as a dev dependency (and download its Chromium build), or install it globally. Nothing was checked.',
  );
  process.exit(EXIT.TOOL_MISSING);
}
const axe = loadAxe();
if (!axe && ci && !opts['allow-no-axe']) {
  console.error(
    'axe-core not found and --ci needs it (npm i -D axe-core), or pass --allow-no-axe to run without accessibility rules. Nothing was checked.',
  );
  process.exit(EXIT.TOOL_MISSING);
}

let browser;
try {
  browser = await playwright.chromium.launch();
} catch (e) {
  console.error(`Chromium could not be started (npx playwright install chromium?). Nothing was checked.\n${String(e).slice(0, 400)}`);
  process.exit(EXIT.TOOL_MISSING);
}

mkdirSync(outDir, { recursive: true });
const report = {
  tool: 'check_ui',
  url,
  startedAt: new Date().toISOString(),
  options: { widths, themes, themeKey, expectStatus: expected ?? '2xx', ci, wait },
  outDir,
  axe: axe
    ? { ran: true, version: axe.version, tags: AXE_TAGS }
    : { ran: false, reason: 'axe-core not installed: accessibility rules were NOT run' },
  runs: [],
  focusWalk: null,
  summary: null,
};
const widest = Math.max(...widths);
const clip = (s, n = 400) => String(s).slice(0, n);

async function runAxe(page) {
  await page.evaluate(axe.source);
  return page.evaluate(async (tags) => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      count: v.nodes.length,
      nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
    }));
  }, AXE_TAGS);
}

async function walkFocus(page) {
  const stops = [];
  await page.mouse.click(1, 1);
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(focusStop);
    if (!stop) break;
    if (stops.length && stops[0].key === stop.key) break; // wrapped around
    stops.push(stop);
  }
  return {
    stops: stops.map(({ key, ...s }) => s),
    withoutVisibleFocus: stops.filter((s) => !s.visibleFocus).map((s) => s.el + ' "' + s.name + '"'),
  };
}

async function checkOne(width, theme) {
  const run = {
    width,
    theme,
    checked: false,
    status: null,
    statusExpected: false,
    finalUrl: null,
    redirects: [],
    consoleErrors: [],
    pageErrors: [],
    hydrationErrors: [],
    failedRequests: [],
  };
  report.runs.push(run);
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
  // Theme switchers that persist a choice (next-themes and similar) read it on first paint.
  await ctx.addInitScript(
    ([key, value]) => {
      try {
        localStorage.setItem(key, value);
      } catch {}
    },
    [themeKey, theme],
  );
  const page = await ctx.newPage();
  // Listeners first, navigation second: hydration errors fire during the first render.
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = clip(m.text());
    // A deliberately requested HTTP error is itself logged by Chromium.
    if (expected && m.location()?.url === mainRequest?.url() && /^Failed to load resource:.* status of [45]\d\d/.test(text)) return;
    run.consoleErrors.push(text);
    if (HYDRATION.test(text)) run.hydrationErrors.push(text);
  });
  page.on('pageerror', (e) => {
    const text = clip(e?.message ?? e);
    run.pageErrors.push(text);
    if (HYDRATION.test(text)) run.hydrationErrors.push(text);
  });
  page.on('requestfailed', (r) => {
    run.failedRequests.push({ url: r.url(), error: r.failure()?.errorText ?? 'failed' });
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.request() !== mainRequest) run.failedRequests.push({ url: r.url(), status: r.status() });
  });
  let mainRequest = null;
  page.on('request', (r) => {
    if (!mainRequest && r.isNavigationRequest() && r.frame() === page.mainFrame()) mainRequest = r;
  });
  try {
    const response = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    // Pages that keep a connection open never go idle: wait for it, but do not fail on it.
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
      run.note = 'network did not go idle within 10 s';
    });
    await page.waitForTimeout(wait);
    run.finalUrl = page.url();
    if (response) {
      run.status = response.status();
      mainRequest = response.request();
      for (let r = response.request().redirectedFrom(); r; r = r.redirectedFrom()) {
        const hop = await r.response();
        run.redirects.unshift({ url: r.url(), status: hop ? hop.status() : null });
      }
      // The main document must not be listed as a failed sub-resource.
      run.failedRequests = run.failedRequests.filter((f) => f.url !== response.url() || f.error);
    }
    run.statusExpected = run.status !== null && statusOk(run.status);
    if (!run.statusExpected) {
      run.error =
        run.status === null
          ? 'no HTTP response for the document'
          : `HTTP ${run.status} at ${run.finalUrl} (expected ${expected ? expected.join(' or ') : '2xx'})`;
    }
    const tag = `${width}-${theme}`;
    run.screenshot = path.join(outDir, `page-${tag}.png`);
    await page.screenshot({ path: run.screenshot, fullPage: true });
    run.theme_applied = await page.evaluate(themeState);
    Object.assign(run, await page.evaluate(auditDom));
    run.scrollX = await page.evaluate(scrollProbe);
    // axe runs on every load: contrast and layout findings differ by width and theme.
    run.axe = axe ? await runAxe(page) : null;
    if (width === widest && theme === themes[0]) report.focusWalk = await walkFocus(page);
    // A page that answered with an unexpected status was rendered, but it is not
    // the page that was asked for: it does not count as checked.
    run.checked = run.statusExpected;
  } catch (e) {
    run.error = clip(e?.message ?? e).split('\n')[0];
  } finally {
    await ctx.close();
  }
}

for (const width of widths) for (const theme of themes) await checkOne(width, theme);
await browser.close();

const label = (r) => `${r.width}px ${r.theme}`;
const notChecked = report.runs.filter((r) => !r.checked);
const findings = [];
for (const r of report.runs.filter((x) => x.checked)) {
  if (r.consoleErrors.length) findings.push(`${label(r)}: ${r.consoleErrors.length} console error(s): ${r.consoleErrors[0]}`);
  if (r.failedRequests.length) findings.push(`${label(r)}: ${r.failedRequests.length} failed request(s): ${r.failedRequests[0].url}`);
  if (r.pageErrors.length) findings.push(`${label(r)}: ${r.pageErrors.length} page error(s): ${r.pageErrors[0]}`);
  if (r.hydrationErrors.length) findings.push(`${label(r)}: ${r.hydrationErrors.length} hydration error(s)`);
  if (r.axe?.length) findings.push(`${label(r)}: axe ${r.axe.map((v) => `${v.id}×${v.count}`).join(', ')}`);
  if (r.scrollX > 0) findings.push(`${label(r)}: the window scrolls sideways (scrollX ${r.scrollX})`);
}
let exitCode = EXIT.OK;
if (notChecked.length) exitCode = EXIT.NOT_CHECKED;
else if (ci && findings.length) exitCode = EXIT.FINDINGS;
report.summary = {
  loads: report.runs.length,
  checked: report.runs.length - notChecked.length,
  notChecked: notChecked.map((r) => ({ width: r.width, theme: r.theme, error: r.error })),
  findings,
  findingsFailTheRun: ci,
  axeRan: !!axe,
  exitCode,
};

const json = JSON.stringify(report, null, 2);
writeFileSync(path.join(outDir, 'report.json'), json);
if (opts.json) {
  mkdirSync(path.dirname(path.resolve(opts.json)), { recursive: true });
  writeFileSync(path.resolve(opts.json), json);
}
console.log(json);

if (!axe) console.error('axe-core not installed: accessibility rules were NOT run.');
for (const r of notChecked) console.error(`NOT CHECKED ${label(r)}: ${r.error}`);
for (const f of findings) console.error(`${ci ? 'FAIL' : 'finding'} ${f}`);
console.error(`check_ui: ${report.summary.checked}/${report.summary.loads} loads checked, ${findings.length} finding(s), exit ${exitCode}`);
process.exit(exitCode);
