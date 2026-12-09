import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const extraBrowsers = env.allBrowsers
  ? [
      { name: 'ui-firefox', testDir: './tests/ui', use: { ...devices['Desktop Firefox'] } },
      { name: 'ui-webkit', testDir: './tests/ui', use: { ...devices['Desktop Safari'] } },
    ]
  : [];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 2 : undefined,
  timeout: 45_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL: env.webUrl,
    // The app under test exposes stable `data-test` hooks, so getByTestId() targets them.
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    // Pure API tests: no browser is launched.
    { name: 'api', testDir: './tests/api' },

    // UI tests (Chromium by default; ALL_BROWSERS=1 adds Firefox + WebKit).
    { name: 'ui-chromium', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
    ...extraBrowsers,

    // Hybrid end-to-end flows: API for setup, UI for verification.
    { name: 'e2e', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
  ],
});
