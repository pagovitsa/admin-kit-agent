// Tests for skills/senior-frontend/scripts/check_ui.mjs (audit finding Σ6).
// Each test runs the real script as a child process against the fixture server
// and asserts on its exit code and JSON report.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, symlinkSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startFixture, closedPort } from './fixture-server.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const qaDir = path.resolve(here, '../..');
const script = path.resolve(qaDir, '../skills/senior-frontend/scripts/check_ui.mjs');

let fixture;
let work;
before(async () => {
  fixture = await startFixture();
  work = mkdtempSync(path.join(tmpdir(), 'check-ui-test-'));
});
after(async () => {
  await fixture.close();
  rmSync(work, { recursive: true, force: true });
});

let n = 0;
function run(args, { cwd = qaDir } = {}) {
  const out = path.join(work, `out-${++n}`);
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [script, ...args, '--out', out, '--wait', '0'],
      { cwd, maxBuffer: 32 * 1024 * 1024, timeout: 120000 },
      (error, stdout, stderr) => {
        let report = null;
        try {
          report = JSON.parse(stdout);
        } catch {}
        resolve({ code: error ? error.code : 0, report, stderr, out });
      },
    );
  });
}
const one = ['--widths', '375', '--themes', 'light'];

test('200: exit 0, status and final URL recorded, every width × theme checked, axe ran', async () => {
  const r = await run([`${fixture.origin}/ok`]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.report.runs.length, 4);
  assert.deepEqual(
    r.report.runs.map((x) => `${x.width}-${x.theme}`),
    ['375-light', '375-dark', '1280-light', '1280-dark'],
  );
  for (const x of r.report.runs) {
    assert.equal(x.checked, true);
    assert.equal(x.status, 200);
    assert.equal(x.finalUrl, `${fixture.origin}/ok`);
    assert.deepEqual(x.axe, []);
    assert.equal(x.scrollX, 0);
    assert.ok(existsSync(x.screenshot));
  }
  assert.equal(r.report.axe.ran, true);
  assert.ok(r.report.axe.tags.includes('wcag21a'));
  assert.equal(r.report.summary.exitCode, 0);
  assert.ok(r.report.focusWalk);
  assert.deepEqual(JSON.parse(readFileSync(path.join(r.out, 'report.json'), 'utf8')).summary, r.report.summary);
});

test('404: exit 3, reported as not checked', async () => {
  const r = await run([`${fixture.origin}/missing`, ...one]);
  assert.equal(r.code, 3);
  assert.equal(r.report.runs[0].status, 404);
  assert.equal(r.report.runs[0].checked, false);
  assert.match(r.report.runs[0].error, /HTTP 404/);
  assert.equal(r.report.summary.notChecked.length, 1);
  assert.match(r.stderr, /NOT CHECKED/);
});

test('404 with --expect-status 404: exit 0 (checking the error page on purpose)', async () => {
  const r = await run([`${fixture.origin}/missing`, ...one, '--expect-status', '404']);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.report.runs[0].status, 404);
  assert.equal(r.report.runs[0].checked, true);
});

test('200 with --expect-status 404: exit 3 (the error page did not show)', async () => {
  const r = await run([`${fixture.origin}/ok`, ...one, '--expect-status', '404']);
  assert.equal(r.code, 3);
});

test('500: exit 3', async () => {
  const r = await run([`${fixture.origin}/boom`, ...one]);
  assert.equal(r.code, 3);
  assert.equal(r.report.runs[0].status, 500);
});

test('refused connection: exit 3, nothing reported as checked', async () => {
  const port = await closedPort();
  const r = await run([`http://127.0.0.1:${port}/`, ...one]);
  assert.equal(r.code, 3);
  assert.equal(r.report.runs[0].checked, false);
  assert.equal(r.report.runs[0].status, null);
  assert.match(r.report.runs[0].error, /ERR_CONNECTION_REFUSED/);
  assert.equal(r.report.summary.checked, 0);
});

test('redirect: final URL, final status and the hop are recorded', async () => {
  const r = await run([`${fixture.origin}/redirect`, ...one]);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.report.runs[0].finalUrl, `${fixture.origin}/ok`);
  assert.equal(r.report.runs[0].status, 200);
  assert.deepEqual(r.report.runs[0].redirects, [{ url: `${fixture.origin}/redirect`, status: 302 }]);
});

test('redirect to a 404: exit 3', async () => {
  const r = await run([`${fixture.origin}/redirect-missing`, ...one]);
  assert.equal(r.code, 3);
  assert.equal(r.report.runs[0].status, 404);
});

test('page that throws: reported; exit 0 by default, 4 with --ci', async () => {
  const loose = await run([`${fixture.origin}/throws`, ...one]);
  assert.equal(loose.code, 0);
  assert.equal(loose.report.runs[0].pageErrors.length, 1);
  assert.match(loose.report.runs[0].pageErrors[0], /fixture boom/);
  assert.equal(loose.report.summary.findings.length, 1);
  const strict = await run([`${fixture.origin}/throws`, ...one, '--ci']);
  assert.equal(strict.code, 4);
  assert.match(strict.stderr, /FAIL .*page error/);
});

test('hydration error: recognised as such; --ci exits 4', async () => {
  const r = await run([`${fixture.origin}/hydration`, ...one, '--ci']);
  assert.equal(r.code, 4);
  assert.equal(r.report.runs[0].hydrationErrors.length, 1);
  assert.match(r.report.runs[0].hydrationErrors[0], /#418/);
});

test('console error: recorded and fails strict CI', async () => {
  const r = await run([`${fixture.origin}/console`, ...one, '--ci']);
  assert.equal(r.code, 4, r.stderr);
  assert.equal((await run([`${fixture.origin}/console`, ...one])).code, 0);
  assert.deepEqual(r.report.runs[0].consoleErrors, ['fixture console error']);
});

test('failed sub-resource: recorded with its status', async () => {
  const r = await run([`${fixture.origin}/subresource`, ...one]);
  assert.equal(r.code, 0);
  assert.deepEqual(r.report.runs[0].failedRequests, [{ url: `${fixture.origin}/nope.png`, status: 404 }]);
});

test('axe violation: listed per load; exit 0 by default, 4 with --ci', async () => {
  const loose = await run([`${fixture.origin}/axe`, '--widths', '375,1280', '--themes', 'light']);
  assert.equal(loose.code, 0);
  for (const x of loose.report.runs) {
    assert.deepEqual(x.axe.map((v) => v.id).sort(), ['button-name', 'image-alt']);
  }
  const strict = await run([`${fixture.origin}/axe`, ...one, '--ci']);
  assert.equal(strict.code, 4);
});

test('a rule that only the wcag21a tag carries is run', async () => {
  const r = await run([`${fixture.origin}/wcag21a`, ...one, '--ci']);
  assert.equal(r.code, 4);
  assert.deepEqual(r.report.runs[0].axe.map((v) => v.id), ['label-content-name-mismatch']);
});

test('sideways scroll: real scrollX reported; --ci exits 4', async () => {
  const r = await run([`${fixture.origin}/wide`, ...one, '--ci']);
  assert.equal(r.code, 4);
  assert.ok(r.report.runs[0].scrollX > 0);
  assert.ok(r.report.runs[0].overflowPx > 0);
});

test('unreachable overflow (overflow-x: clip) is not a sideways scroll', async () => {
  const r = await run([`${fixture.origin}/clipped`, ...one, '--ci']);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.report.runs[0].scrollX, 0);
});

test('themes: the dark load really is dark (localStorage key and class on <html>)', async () => {
  const r = await run([`${fixture.origin}/themed`, '--widths', '375']);
  assert.equal(r.code, 0, r.stderr);
  const [light, dark] = r.report.runs;
  assert.equal(light.theme_applied.htmlClass, '');
  assert.equal(light.theme_applied.background, 'rgb(255, 255, 255)');
  assert.equal(dark.theme_applied.htmlClass, 'dark');
  assert.equal(dark.theme_applied.background, 'rgb(17, 17, 17)');
  assert.equal(dark.theme_applied.prefersDark, true);
});

test('usage error: exit 1', async () => {
  assert.equal((await run([])).code, 1);
  assert.equal((await run(['not-a-url'])).code, 1);
  assert.equal((await run([`${fixture.origin}/ok`, '--nope'])).code, 1);
});

test('--json writes the same report to the given file', async () => {
  const file = path.join(work, 'nested', 'report.json');
  const r = await run([`${fixture.origin}/ok`, ...one, '--json', file]);
  assert.equal(r.code, 0);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).runs[0].status, 200);
});

// A project that has Playwright but not axe-core: the script is copied there so
// that neither lookup base (cwd, script folder) can see qa/node_modules/axe-core.
function projectWithoutAxe() {
  const dir = mkdtempSync(path.join(work, 'no-axe-'));
  mkdirSync(path.join(dir, 'node_modules', '@playwright'), { recursive: true });
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    symlinkSync(path.join(qaDir, 'node_modules', name), path.join(dir, 'node_modules', name), 'dir');
  }
  return dir;
}

test('without axe-core: still checks, says clearly that axe did not run', async () => {
  const dir = projectWithoutAxe();
  const scripts = path.join(dir, 'scripts');
  mkdirSync(scripts);
  const { cpSync } = await import('node:fs');
  cpSync(path.dirname(script), scripts, { recursive: true });
  const exec = (args) =>
    new Promise((resolve) => {
      execFile(process.execPath, [path.join(scripts, 'check_ui.mjs'), ...args, '--out', path.join(dir, 'o'), '--wait', '0'], { cwd: dir, maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
        let report = null;
        try {
          report = JSON.parse(stdout);
        } catch {}
        resolve({ code: error ? error.code : 0, report, stderr });
      });
    });
  const loose = await exec([`${fixture.origin}/axe`, ...one]);
  assert.equal(loose.code, 0, loose.stderr);
  assert.equal(loose.report.axe.ran, false);
  assert.equal(loose.report.runs[0].axe, null);
  assert.equal(loose.report.summary.axeRan, false);
  assert.match(loose.stderr, /axe-core not installed: accessibility rules were NOT run/);
  // Strict mode refuses to pass without the accessibility rules…
  const strict = await exec([`${fixture.origin}/ok`, ...one, '--ci']);
  assert.equal(strict.code, 2);
  assert.match(strict.stderr, /axe-core not found/);
  // …unless that is asked for explicitly.
  const allowed = await exec([`${fixture.origin}/ok`, ...one, '--ci', '--allow-no-axe']);
  assert.equal(allowed.code, 0, allowed.stderr);
  assert.equal(allowed.report.axe.ran, false);
});

test('without Playwright: exit 2', async () => {
  const dir = mkdtempSync(path.join(work, 'no-pw-'));
  const { cpSync } = await import('node:fs');
  cpSync(path.dirname(script), path.join(dir, 'scripts'), { recursive: true });
  const code = await new Promise((resolve) => {
    execFile(process.execPath, [path.join(dir, 'scripts', 'check_ui.mjs'), `${fixture.origin}/ok`], { cwd: dir }, (error) => resolve(error ? error.code : 0));
  });
  assert.equal(code, 2);
});

test('strict CI rejects failed subresources and accepts a requested error page', async () => {
  const missing = await run([`${fixture.origin}/subresource`, ...one, '--ci']);
  assert.equal(missing.code, 4, missing.stderr);
  assert.match(missing.stderr, /failed request/);
  const expected = await run([`${fixture.origin}/missing`, ...one, '--expect-status', '404', '--ci']);
  assert.equal(expected.code, 0, expected.stderr);
});

test('bad matrix or missing option value cannot silently skip a load or swallow --ci', async () => {
  for (const args of [['--widths', '375,nope'], ['--tabs', '--ci'], ['--tabs', '-1']]) {
    assert.equal((await run([`${fixture.origin}/ok`, ...args])).code, 1);
  }
});
