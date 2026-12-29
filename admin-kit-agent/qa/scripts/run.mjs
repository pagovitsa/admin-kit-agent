#!/usr/bin/env node
// Runs the QA suites and writes machine-readable results.
//
//   node scripts/run.mjs [--only checker,routes,regression,functional,engines]
//
// Environment (see README.md): BASE_URL, PROJECT_DIR, PORT, SERVER_NODE,
// RESULTS_DIR, QA_WORKERS, QA_MOBILE_LOCALE, QA_MOBILE_TZ, QA_DESKTOP_LOCALE,
// QA_DESKTOP_TZ.
//
// Exit codes:
//   0  every selected suite ran, and every test passed (none failed, none skipped)
//   1  a test failed, was skipped or did not run, or a suite produced no result
//   2  setup problem: bad arguments, the server did not start, BASE_URL not reachable
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { verifyRoutes } from '../../scripts/_routes.mjs';
import { ROUTES } from '../lib/routes.mjs';
import { BASE_URL, CONDITIONS, PORT, PROJECT_DIR, QA_DIR, RESULTS_DIR, AXE_TAGS } from '../lib/config.mjs';

const SUITES = {
  checker: { kind: 'node', files: ['tests/checker/check-ui.test.mjs'], needsApp: false },
  routes: { kind: 'playwright', target: 'tests/e2e/routes.spec.mjs', needsApp: true },
  regression: { kind: 'playwright', target: 'tests/e2e/regression.spec.mjs', needsApp: true },
  engines: { kind: 'playwright', target: 'tests/e2e/engines.spec.mjs', needsApp: true },
  functional: { kind: 'playwright', target: 'tests/e2e/functional', needsApp: true },
};

const args = process.argv.slice(2);
let selected = Object.keys(SUITES);
const only = args.indexOf('--only');
if (only >= 0) selected = (args[only + 1] || '').split(',').filter(Boolean);
if (!selected.length || new Set(selected).size !== selected.length || selected.some((s) => !Object.hasOwn(SUITES, s)) || (args.length && (only !== 0 || args.length !== 2))) {
  console.error(`Usage: node scripts/run.mjs [--only ${Object.keys(SUITES).join(',')}]`);
  process.exit(2);
}

if (selected.includes('routes')) {
  try {
    const source = PROJECT_DIR || path.resolve(QA_DIR, '../template');
    console.error('Verified ' + verifyRoutes(source, ROUTES) + ' application routes against ' + source);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

mkdirSync(RESULTS_DIR, { recursive: true });
const pkg = (name) => JSON.parse(readFileSync(path.join(QA_DIR, 'node_modules', name, 'package.json'), 'utf8')).version;
const strip = (s) => String(s ?? '').replace(/\u001b\[[0-9;]*m/g, '');

async function reachable(url) {
  try {
    const r = await fetch(url, { redirect: 'manual' });
    return r.status < 500;
  } catch {
    return false;
  }
}

// ── the application under test ──────────────────────────────────────────────
let server = null;
let serverNode = null;
const needsApp = selected.some((s) => SUITES[s].needsApp);
if (needsApp) {
  if (PROJECT_DIR && !process.env.BASE_URL) {
    if (!existsSync(path.join(PROJECT_DIR, '.next', 'BUILD_ID'))) {
      console.error(`${PROJECT_DIR} has no production build. Run "npm run build" there first.`);
      process.exit(2);
    }
    if (await reachable(BASE_URL)) {
      console.error(`Something already answers at ${BASE_URL}. Stop it, choose another PORT, or pass BASE_URL to test it.`);
      process.exit(2);
    }
    // SERVER_NODE: the node binary that serves the app (default: the one running this script).
    serverNode = process.env.SERVER_NODE || process.execPath;
    server = spawn(serverNode, [path.join(PROJECT_DIR, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-H', '127.0.0.1', '-p', String(PORT)], {
      cwd: PROJECT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const log = [];
    server.stdout.on('data', (d) => log.push(String(d)));
    server.stderr.on('data', (d) => log.push(String(d)));
    let up = false;
    for (let i = 0; i < 120 && server.exitCode === null; i++) {
      if ((up = await reachable(BASE_URL))) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!up) {
      console.error(`next start did not come up at ${BASE_URL}:\n${log.join('')}`);
      stopServer();
      process.exit(2);
    }
    console.error(`Serving ${PROJECT_DIR} at ${BASE_URL} (pid ${server.pid})`);
  } else if (!(await reachable(BASE_URL))) {
    console.error(`Nothing answers at ${BASE_URL}. Start the app, or set PROJECT_DIR to a built project so this script serves it.`);
    process.exit(2);
  }
}
function stopServer() {
  // Only the process started here, by its pid.
  if (server && server.exitCode === null) server.kill('SIGTERM');
}
process.on('exit', stopServer);
process.on('SIGTERM', () => process.exit(143));
process.on('SIGINT', () => {
  stopServer();
  process.exit(130);
});

// ── running ────────────────────────────────────────────────────────────────
function runNodeSuite(name, suite) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...suite.files], { cwd: QA_DIR, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const tap = (r.stdout || '') + (r.stderr || '');
  writeFileSync(path.join(RESULTS_DIR, `${name}.tap`), tap);
  const n = (key) => Number(tap.match(new RegExp(`^# ${key} (\\d+)`, 'm'))?.[1] ?? NaN);
  const tests = [...tap.matchAll(/^(not ok|ok) \d+ - (.*?)(?: # (SKIP|TODO).*)?$/gm)].map((m) => ({
    title: m[2],
    status: m[3] ? 'skipped' : m[1] === 'ok' ? 'passed' : 'failed',
  }));
  const total = n('tests');
  return {
    suite: name,
    ran: Number.isFinite(total) && total > 0,
    total: Number.isFinite(total) ? total : 0,
    passed: n('pass') || 0,
    failed: (n('fail') || 0) + (n('cancelled') || 0),
    skipped: (n('skipped') || 0) + (n('todo') || 0),
    flaky: 0,
    exitCode: r.status,
    tests,
  };
}

function runPlaywrightSuite(name, suite) {
  const jsonFile = path.join(RESULTS_DIR, `${name}.playwright.json`);
  rmSync(jsonFile, { force: true });
  const r = spawnSync(process.execPath, [path.join(QA_DIR, 'node_modules', '@playwright', 'test', 'cli.js'), 'test', suite.target, '--reporter=line,json'], {
    cwd: QA_DIR,
    stdio: ['ignore', 'inherit', 'inherit'],
    env: {
      ...process.env,
      BASE_URL,
      RESULTS_DIR,
      PLAYWRIGHT_JSON_OUTPUT_FILE: jsonFile,
      QA_ARTIFACTS_DIR: path.join(RESULTS_DIR, 'artifacts', name),
    },
  });
  const out = { suite: name, ran: false, total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0, exitCode: r.status, tests: [] };
  if (!existsSync(jsonFile)) return out;
  const report = JSON.parse(readFileSync(jsonFile, 'utf8'));
  const walk = (node) => {
    for (const spec of node.specs ?? []) {
      for (const t of spec.tests) {
        const last = t.results[t.results.length - 1];
        // Playwright: expected = passed as written, unexpected = failed, flaky = passed on retry.
        const status = t.status === 'expected' && last?.status === 'passed' ? 'passed' : t.status === 'skipped' ? 'skipped' : t.status === 'flaky' ? 'flaky' : 'failed';
        out.tests.push({
          project: t.projectName,
          title: spec.title,
          file: spec.file,
          status,
          durationMs: last?.duration ?? null,
          observed: (t.annotations ?? []).filter((a) => a.type === 'observed').map((a) => a.description),
          error: status === 'failed' ? strip(last?.errors?.[0]?.message).split('\n').slice(0, 6).join('\n') : undefined,
        });
      }
    }
    for (const child of node.suites ?? []) walk(child);
  };
  report.suites.forEach(walk);
  for (const t of out.tests) {
    out.total += 1;
    out[t.status] += 1;
  }
  out.ran = out.total > 0;
  out.playwrightErrors = (report.errors ?? []).map((e) => strip(e.message).slice(0, 500));
  if (name === 'engines') {
    for (const engine of ['webkit', 'firefox']) {
      const expected = ROUTES.length + 2; // second security viewport and delayed invoice hydration
      const count = out.tests.filter((t) => t.project === engine).length;
      if (count !== expected) out.playwrightErrors.push(`${engine}: expected ${expected} tests, got ${count}`);
    }
  }
  return out;
}

// routes: fold the per-load records into one matrix.
function routesMatrix() {
  const dir = path.join(RESULTS_DIR, 'routes');
  if (!existsSync(dir)) return null;
  const records = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8')));
  const key = (r) => `${r.width}-${r.theme}`;
  const byRoute = {};
  const byCondition = {};
  const byRule = {};
  for (const r of records) {
    const problems = [];
    if (!r.completed) problems.push('not completed');
    if (r.pageErrors?.length) problems.push(`${r.pageErrors.length} page error(s)`);
    if (r.hydrationErrors?.length) problems.push('hydration error');
    if (r.consoleErrors?.length) problems.push(`${r.consoleErrors.length} console error(s)`);
    if (r.failedRequests?.length) problems.push(`${r.failedRequests.length} failed request(s)`);
    if (r.completed && r.h1 !== 1) problems.push(`${r.h1} h1`);
    if (r.scrollX) problems.push(`scrollX ${r.scrollX}`);
    for (const v of r.axe ?? []) problems.push(`axe ${v.id} ×${v.count}`);
    (byRoute[r.route] ??= {})[key(r)] = { passed: r.passed, http: r.http?.status ?? null, final: r.final ?? null, problems };
    const c = (byCondition[key(r)] ??= { width: r.width, theme: r.theme, locale: r.locale, timezone: r.timezone, loads: 0, passed: 0, failed: 0, withAxeViolations: 0, withPageErrors: 0 });
    c.loads += 1;
    c[r.passed ? 'passed' : 'failed'] += 1;
    if (r.axe?.length) c.withAxeViolations += 1;
    if (r.pageErrors?.length) c.withPageErrors += 1;
    for (const v of r.axe ?? []) {
      const rule = (byRule[v.id] ??= { impact: v.impact, help: v.help, loads: 0, nodes: 0, routes: {} });
      rule.loads += 1;
      rule.nodes += v.count;
      (rule.routes[r.route] ??= {})[key(r)] = v.count;
    }
  }
  const matrix = {
    loads: records.length,
    expectedLoads: ROUTES.length * CONDITIONS.length,
    complete: records.length === ROUTES.length * CONDITIONS.length &&
      ROUTES.every(route => CONDITIONS.every(c => byRoute[route]?.[key(c)]?.passed === true)) &&
      records.every(r => r.completed && Array.isArray(r.axe)),
    axe: { version: pkg('axe-core'), tags: AXE_TAGS, loadsScanned: records.filter((r) => Array.isArray(r.axe)).length },
    byCondition,
    byRule,
    byRoute,
  };
  writeFileSync(path.join(RESULTS_DIR, 'routes-matrix.json'), JSON.stringify(matrix, null, 2));
  return matrix;
}

const results = [];
for (const name of selected) {
  console.error(`\n━━ ${name} ━━`);
  if (name === 'routes') rmSync(path.join(RESULTS_DIR, 'routes'), { recursive: true, force: true });
  const suite = SUITES[name];
  const result = suite.kind === 'node' ? runNodeSuite(name, suite) : runPlaywrightSuite(name, suite);
  writeFileSync(path.join(RESULTS_DIR, `${name}.json`), JSON.stringify(result, null, 2));
  for (const error of result.playwrightErrors ?? []) console.error(`${name}: ${error}`);
  results.push(result);
}
stopServer();

const matrix = selected.includes('routes') ? routesMatrix() : null;
if (selected.includes('routes') && !matrix?.complete) {
  console.error(`Incomplete route matrix: ${matrix?.loads ?? 0} records for ${ROUTES.length * CONDITIONS.length} required combinations.`);
}
const totals = { total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0 };
for (const r of results) for (const k of Object.keys(totals)) totals[k] += r[k];
// A test counts as passed only if it ran and passed. Skipped and flaky tests are
// counted on their own and make the run fail, as does a suite with no result.
const ok = (!selected.includes('routes') || matrix?.complete === true) &&
  results.every((r) => r.ran && r.exitCode === 0 && !r.playwrightErrors?.length && r.total > 0 && r.failed === 0 && r.skipped === 0 && r.flaky === 0 && r.passed === r.total);
const summary = {
  tool: 'admin-kit-agent-qa',
  finishedAt: new Date().toISOString(),
  ok,
  baseUrl: needsApp ? BASE_URL : null,
  projectDir: PROJECT_DIR,
  environment: {
    node: process.version,
    serverNode: serverNode ? spawnSync(serverNode, ['-v'], { encoding: 'utf8' }).stdout.trim() : 'not started by this run',
    platform: `${process.platform} ${process.arch}`,
    playwright: pkg('@playwright/test'),
    axeCore: pkg('axe-core'),
    pdfjs: pkg('pdfjs-dist'),
    conditions: CONDITIONS.map((c) => ({ width: c.width, theme: c.theme, locale: c.locale, timezone: c.timezoneId, reducedMotion: c.reducedMotion })),
  },
  totals,
  suites: Object.fromEntries(results.map((r) => [r.suite, { ran: r.ran, total: r.total, passed: r.passed, failed: r.failed, skipped: r.skipped, flaky: r.flaky, exitCode: r.exitCode }])),
  notSelected: Object.keys(SUITES).filter((s) => !selected.includes(s)),
  routes: matrix && {
    loads: matrix.loads,
    expectedLoads: matrix.expectedLoads,
    complete: matrix.complete,
    axe: matrix.axe,
    byCondition: matrix.byCondition,
    axeRules: Object.fromEntries(Object.entries(matrix.byRule).map(([id, r]) => [id, { loads: r.loads, nodes: r.nodes, routes: Object.keys(r.routes).length }])),
  },
  failed: results.flatMap((r) => r.tests.filter((t) => t.status !== 'passed').map((t) => ({ suite: r.suite, status: t.status, title: t.title }))),
};
writeFileSync(path.join(RESULTS_DIR, 'summary.json'), JSON.stringify(summary, null, 2));

console.error('\nsuite        total  passed  failed  skipped  flaky');
for (const r of results) {
  console.error(`${r.suite.padEnd(12)} ${String(r.total).padStart(5)}  ${String(r.passed).padStart(6)}  ${String(r.failed).padStart(6)}  ${String(r.skipped).padStart(7)}  ${String(r.flaky).padStart(5)}${r.ran ? '' : '   NO RESULT'}`);
}
console.error(`\n${ok ? 'OK' : 'NOT OK'}: results in ${RESULTS_DIR}`);
process.exit(ok ? 0 : 1);
