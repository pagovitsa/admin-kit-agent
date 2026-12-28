// Suite a: every route × {375, 1280} × {light, dark} on a production build.
// One test per load. Each test writes a JSON record to RESULTS_DIR/routes/,
// which scripts/run.mjs folds into routes-matrix.json.
import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { CONDITIONS, RESULTS_DIR } from '../../lib/config.mjs';
import { REDIRECTS, ROUTES } from '../../lib/routes.mjs';
import { load, open, runAxe, scrollX, themeState } from '../../lib/browser.mjs';

const outDir = path.join(RESULTS_DIR, 'routes');
mkdirSync(outDir, { recursive: true });
const slug = (route) => (route === '/' ? 'root' : route.slice(1).replace(/\//g, '__'));

for (const route of ROUTES) {
  for (const condition of CONDITIONS) {
    const id = `${route} · ${condition.width} · ${condition.theme}`;
    test(id, async ({ browser, request }) => {
      const record = {
        route,
        width: condition.width,
        theme: condition.theme,
        locale: condition.locale,
        timezone: condition.timezoneId,
        reducedMotion: condition.reducedMotion,
        completed: false,
      };
      const { context, page, log } = await open(browser, condition);
      try {
        // 1. The raw answer, without following redirects.
        const raw = await request.get(route, { maxRedirects: 0 });
        record.http = { status: raw.status(), location: raw.headers().location ?? null };
        const target = REDIRECTS[route];
        if (target) {
          expect.soft(raw.status(), 'redirect status').toBe(307);
          expect.soft(raw.headers().location, 'redirect target').toBe(target);
        } else {
          expect.soft(raw.status(), 'HTTP status').toBe(200);
        }

        // 2. The page in the browser.
        const response = await load(page, route);
        record.final = { path: new URL(page.url()).pathname, status: response?.status() ?? null };
        expect.soft(record.final.status, 'final status').toBe(200);
        expect.soft(record.final.path, 'final path').toBe(target ?? route);

        record.h1 = await page.locator('h1').count();
        expect.soft(record.h1, 'number of h1').toBe(1);

        record.themeApplied = await themeState(page);
        expect.soft(record.themeApplied.dark, 'dark class on <html>').toBe(condition.theme === 'dark');

        record.scrollX = await scrollX(page);
        expect.soft(record.scrollX, 'window.scrollX after scrollTo(2000, 0)').toBe(0);

        record.runningAnimations = await page.evaluate(
          () => document.getAnimations().filter((a) => a.playState === 'running').length,
        );

        record.axe = await runAxe(page);
        expect
          .soft(
            record.axe.map((v) => `${v.id} ×${v.count}`),
            'axe violations',
          )
          .toEqual([]);
        // Include late errors emitted during animation settling and the axe audit.
        for (const [name, events] of Object.entries(log)) {
          record[name] = [...events];
          expect.soft(record[name], name).toEqual([]);
        }
        record.completed = true;
      } finally {
        record.passed = record.completed && test.info().errors.length === 0;
        writeFileSync(
          path.join(outDir, `${slug(route)}--${condition.width}-${condition.theme}.json`),
          JSON.stringify(record, null, 2),
        );
        await context.close();
      }
    });
  }
}
