/**
 * playwright.config.js
 *
 * Central Playwright configuration. Key decisions, explained for
 * whoever picks this framework up next:
 *
 *  - `testDir: './tests'` with separate api/ and ui/ subfolders, so
 *    `npm run test:api` / `npm run test:ui` can target either layer
 *    independently in CI (API tests are fast and have no browser
 *    dependency; UI tests are slower and need browsers installed).
 *  - `webServer` auto-starts our mock Express server before tests run
 *    and tears it down after - this is what makes `npm test` work with
 *    zero manual setup steps for anyone cloning the repo.
 *  - `use.baseURL` is intentionally NOT hardcoded here; it's resolved
 *    per-environment via framework/utils/EnvConfig.js so TEST_ENV=staging
 *    just works without touching this file.
 *  - `retries: 1` on CI only - local runs fail fast for quick feedback,
 *    CI gets one retry to absorb flakiness from shared infra.
 */

const { defineConfig, devices } = require('@playwright/test');

const isCI = !!process.env.CI;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 1,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  use: {
    actionTimeout: 10 * 1000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Spins up the mock Platione backend + mock UI before the suite runs.
  // NOTE: webServer.reuseExistingServer + manual `npm run mock:server` in a
  // separate terminal is the supported local workflow. If your environment
  // has trouble with Playwright's auto-managed webServer process (some
  // sandboxed/CI shells do), start the mock server yourself first, then run
  // tests with PW_SKIP_WEBSERVER=1 to skip this block entirely.
  webServer: process.env.PW_SKIP_WEBSERVER
    ? undefined
    : {
        command: 'node mock-server/server.js',
        url: 'http://localhost:4000',
        reuseExistingServer: true,
        timeout: 10 * 1000,
      },
});
