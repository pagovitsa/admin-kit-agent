# Admin Kit Agent: browser QA

Development tooling for the plugin. It is **not** part of the plugin's runtime,
not part of the template, and adds nothing to the dependencies of a project
scaffolded from the kit. It has its own `package.json` and `node_modules`, and
its results stay out of the distribution ZIP.

It contains two things:

1. **Tests for the skill script** `skills/senior-frontend/scripts/check_ui.mjs`
   (`tests/checker/`), run against a small local HTTP fixture server.
2. **A Playwright suite** (`tests/e2e/`) for a project scaffolded from the
   template, run against its production build:
   - `routes.spec.mjs`: all 57 routes × {375, 1280} × {light, dark} = 228 loads.
   - `regression.spec.mjs`: tests named by the finding ids of the 0.2.0 audit
     (Κ1, Σ1, Σ2, Σ7, Σ8, Μ4, Μ5, Μ8).
   - `engines.spec.mjs` runs 59 tests per additional browser. Firefox defaults to desktop and WebKit to mobile. Both check session hydration at both widths, both invoice editors and a mobile invoice with scripts deliberately held back until the initial form is checked.
   - `functional/`: the functional flows of the audit (kanban, calendar, tables,
     chats and email, invoices, authentication, file manager, dashboards, shell).

## Install

Use Node 24.12.0 for the browser runner. The application can run separately on Node 20.19.0.

```bash
cd qa
npm ci
npx playwright install chromium firefox webkit
```

## Run

The application under test must be a **production build** (`npm run build` in
the project). Either let the runner serve it, or point it at a running server.

```bash
# the runner starts `next start` for a built project, and stops it afterwards
PROJECT_DIR=/path/to/project node scripts/run.mjs

# or test a server that is already running
BASE_URL=http://localhost:3340 node scripts/run.mjs

# one or more suites
node scripts/run.mjs --only checker
PROJECT_DIR=/path/to/project node scripts/run.mjs --only routes,regression,engines

# Playwright directly (single test, debugging); PROJECT_DIR makes Playwright start the server
PROJECT_DIR=/path/to/project npx playwright test regression -g "Κ1"
BASE_URL=http://localhost:3340 npx playwright test functional/kanban
```

`npm test` is `node scripts/run.mjs`; `npm run test:checker`, `test:routes`,
`test:regression` and `test:functional` select one suite.

### Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `PROJECT_DIR` | none | A built project to serve with `next start`. |
| `BASE_URL` | `http://127.0.0.1:$PORT` | Server to test. When set, nothing is started. |
| `PORT` | `3340` | Port for `next start`. |
| `SERVER_NODE` | the Node running the script | Node binary that serves `PROJECT_DIR`. |
| `RESULTS_DIR` | `qa/results` | Where the JSON results go. |
| `QA_WORKERS` | `4` | Playwright workers. |
| `QA_MOBILE_LOCALE`, `QA_MOBILE_TZ` | `el-GR`, `Europe/Athens` | Locale and time zone of the 375 px loads (which also ask for reduced motion). |
| `QA_DESKTOP_LOCALE`, `QA_DESKTOP_TZ` | `en-US`, `America/New_York` | Locale and time zone of the 1280 px loads. |

### Exit codes of `scripts/run.mjs`

| Exit | Meaning |
|---|---|
| 0 | Every selected suite ran and every test passed. |
| 1 | A test failed, was skipped or did not run, or a suite produced no result. |
| 2 | Setup problem: bad arguments, no production build, the server did not start, `BASE_URL` not reachable. |

A skipped test is never counted as passed: it has its own column and makes the
run fail. The suite contains no `test.skip`.

## Results

Written to `RESULTS_DIR`:

| File | Content |
|---|---|
| `summary.json` | Totals and per-suite `total / passed / failed / skipped / flaky`, tool versions, the list of tests that did not pass. |
| `checker.json`, `checker.tap` | The check_ui tests. |
| `routes.json`, `regression.json`, `functional.json` | One entry per test: title, status, duration, error, and the values the test observed (`observed`). |
| `routes-matrix.json` | The 228 loads per route, per width and theme, and per axe rule. |
| `routes/*.json` | One record per load: HTTP status, final path, console and page errors, failed requests, h1 count, theme, `scrollX`, axe violations with their nodes. |
| `*.playwright.json` | Playwright's own JSON report. |
| `artifacts/` | Playwright's error context for failed tests. |

When kept locally, baseline results belong outside the distribution archive.

## What the suites check

**Routes.** For each load: the raw HTTP status (307 and the target for the three
redirects), the final status and path, console errors, uncaught page errors,
hydration errors (listeners are attached before navigation, on a fresh browser
context, so each load is a cold one), exactly one `h1`, the theme actually
applied (`class="dark"` on `<html>`), `window.scrollX` after
`window.scrollTo(2000, 0)`, failed requests, and axe-core with the tags
`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`. Any axe violation fails the
load. No axe rule is disabled. Before axe runs, finite animations are allowed to
finish (up to 3 s), so that contrast is measured on the settled page.

The runner checks that the full set of routes and conditions was scanned.
Unexpected HTTP failures fail the test, including the avatar demo.

**Regression.** See the comments in `tests/e2e/regression.spec.mjs`. Tests
marked "(control)" and the Κ1 cases written the English way pass on 0.2.0 too:
they pin the behaviour that must survive the fix.

Σ1 needs attention: the mismatch exists when the Node that ran `next build`
writes times as `9:30<U+202F>AM` (Node 20.19 and 24.12 do; Node 26 writes a
plain space, like Chromium). `/form-elements` is prerendered, so build the
project under Node 20 or 24 to exercise this test for real.

**PDF.** Invoices are printed with Chromium's own print pipeline (`page.pdf`)
and the text is read back with `pdfjs-dist`. The native print dialog and a
physical printer are not involved.

## The check_ui script

`skills/senior-frontend/scripts/check_ui.mjs` is a generic skill script (any
project, any URL). Its options and exit codes are documented in its header and
in the skill's `SKILL.md`:

| Exit | Meaning |
|---|---|
| 0 | Every load was checked. |
| 1 | Usage error. |
| 2 | Playwright or its browser missing (with `--ci` also axe-core, unless `--allow-no-axe`). |
| 3 | A page was not checked: refused connection, timeout, or an unexpected HTTP status (404, 500; `--expect-status` to check an error page on purpose). |
| 4 | With `--ci` only: page errors, console errors, failed resources, hydration errors, axe violations or sideways scroll. |

## Dependencies

All three are devDependencies of this folder only, pinned to exact versions.

| Package | Version | License | Why |
|---|---|---|---|
| `@playwright/test` | 1.66.1 | Apache-2.0 | Drives Chromium, WebKit and Firefox. test runner for `tests/e2e`. |
| `axe-core` | 4.14.1 | MPL-2.0 | Accessibility rules (the version the 0.2.0 audit used). |
| `pdfjs-dist` | 5.4.530 | Apache-2.0 | Reads the text of the generated invoice PDFs. The newest 5.x release that still runs on Node 20.19 (later ones need Node 22.13). |

The three browsers are downloaded by `npx playwright install chromium firefox webkit` into Playwright's
cache, outside this repository.

## Limits

- Chromium runs the full matrix, functional and regression suites. WebKit and Firefox run the additional engines suite. This does not test physical phones, screen readers or the Safari application.
- Headless Chromium does not request the site icon by itself, so Μ8 asks for
  the declared icons (or `/favicon.ico`) directly.
- The functional flows use the kit's sample data ("Ilse Varga", "Imani
  Okafor", 40 customers, 28 team members). If the sample data changes, the
  flows that name it need updating.
- Dates are read from the page (the calendar's "today", the invoice's issue
  date), so the suite does not depend on the day it runs; the server and the
  browser must agree on the date.

## 0.3.1 regression coverage

The route suite checks PROJECT_DIR/src/app (or the packaged template when using an external URL without PROJECT_DIR) against lib/routes.mjs. A missing, extra or duplicate route, an empty inventory or a dynamic route without a mapping stops the suite. For an external server set PROJECT_DIR to the corresponding local application when available. Run from the plugin tree so the shared scripts directory is accessible.

The invoice regression suite checks cleared date segments and recovery, browser PDF before committing a price, the Print action, Unicode clipboard data and the upper monetary bound on both invoice pages.

## Focused projects

Run the following command after installing the browsers and stopping other dev servers for this app.

```sh
ADMIN_BROWSERS=all ADMIN_TEST_SHOWCASE=1 node scripts/components.mjs /path/to/app /path/to/new-results
```

The runner starts a local dev server. It checks Chromium, Firefox and WebKit in light and dark themes at 390, 768 and 1440 px. Leave ADMIN_BROWSERS unset for Chromium only. Use ADMIN_TEST_SHOWCASE=1 on a clean generated fixture for additional interaction checks. Example controls should have unique accessible names. The report includes runtime errors, serious and critical axe findings, overflow and screenshot differences. Supply a separate clean baseline folder as a third path to compare PNGs, including added and removed states. Keep browser versions, device scale and fonts consistent.

### Require application examples
Set `ADMIN_REQUIRE_CUSTOM=1` to require at least one custom example or `ADMIN_REQUIRED_PREVIEWS=order-count,order-count.empty` to require specific keys. A built-in showcase never satisfies either requirement. The report lists customExamples, libraryExamples, required and compared separately. In doctor.6 projects the initial sync also refuses missing CLI-generated examples before launching a server.

### Component run status

Check the exit code and `run.json`. A successful run has status `passed`, ok true, and a total matching the length of `report.json`. Every row has the same runId as the status file. A new run resets the array before checking the registry or required previews. A preflight failure records status `failed` and an error, even with zero rows. Treat `running` as incomplete. Use a separate output directory for each concurrent job and keep the baseline separate.


### Comparing component images in doctor.6

Capture a fresh baseline with this build. A comparison requires a successful run.json and a complete matching report.json. The runner checks the screenshot inventory and SHA-256 hashes before starting a browser. Unlisted files in a reused folder remain untouched and do not count as removed examples. Use a new folder for each concurrent job.

With `ADMIN_PIXEL_TOLERANCE=1` (default), an image of unchanged dimensions may differ by at most one unit per RGBA channel on at most 0.01% of pixels. Differences are recorded with their count, maximum channel delta, bounds and acceptance decision. Added, removed or resized images fail. Set `ADMIN_PIXEL_TOLERANCE=0` for byte-for-byte comparison. A comparison failure requires inspection before you capture a replacement baseline.
