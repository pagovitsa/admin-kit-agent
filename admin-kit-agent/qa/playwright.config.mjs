import { defineConfig } from '@playwright/test';
import { BASE_URL, PORT, PROJECT_DIR } from './lib/config.mjs';

// With PROJECT_DIR set (and no BASE_URL), Playwright serves that project itself
// with `next start`. scripts/run.mjs starts the server once for all suites and
// passes BASE_URL instead, so this block is for direct `npx playwright test` use.
const serve = PROJECT_DIR && !process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  projects: [
    { name: 'chromium', testIgnore: '**/engines.spec.mjs', use: { browserName: 'chromium' } },
    ...['firefox', 'webkit'].map((browserName) => ({
      name: browserName,
      testMatch: '**/engines.spec.mjs',
      use: { browserName },
    })),
  ],
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: Number(process.env.QA_WORKERS || 4),
  timeout: 60_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['json']],
  outputDir: process.env.QA_ARTIFACTS_DIR || 'test-artifacts',
  use: {
    baseURL: BASE_URL,
    trace: 'off',
    screenshot: 'off',
    actionTimeout: 10_000,
  },
  webServer: serve
    ? {
        command: `npx next start -H 127.0.0.1 -p ${PORT}`,
        cwd: PROJECT_DIR,
        url: BASE_URL,
        reuseExistingServer: false,
        timeout: 120_000,
      }
    : undefined,
});
