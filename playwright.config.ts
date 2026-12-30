import { defineConfig, devices } from '@playwright/test';
import { environment } from './utils/environment';

const { isCI, readOnly, timeouts, viewport } = environment;

/** Matches tests that carry every given tag, plus @readonly where it is required. */
function withTags(...tags: string[]): RegExp {
  const required = readOnly ? [...tags, '@readonly'] : tags;
  return new RegExp(required.map((tag) => `(?=.*${tag}\\b)`).join(''));
}

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  globalSetup: './hooks/global-setup.ts',
  globalTeardown: './hooks/global-teardown.ts',

  fullyParallel: true,
  forbidOnly: isCI,
  // One retry in CI only, to collect a second trace. Locally a flaky test should fail.
  retries: isCI ? 1 : 0,
  workers: environment.workers,
  timeout: timeouts.test,
  expect: { timeout: timeouts.expect },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL: environment.baseURL,
    headless: environment.headless,
    viewport,
    testIdAttribute: 'data-test',
    actionTimeout: timeouts.action,
    navigationTimeout: timeouts.navigation,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: '**/*.setup.ts',
      // Recordings of the login would contain the password.
      use: { ...devices['Desktop Chrome'], viewport, trace: 'off', video: 'off', screenshot: 'off' },
    },
    {
      name: 'chromium',
      grep: withTags(),
      use: { ...devices['Desktop Chrome'], viewport },
      dependencies: ['setup'],
    },
    // Chromium runs everything. The other engines run only what is likely to differ.
    {
      name: 'firefox',
      grep: withTags('@cross-browser'),
      use: { ...devices['Desktop Firefox'], viewport },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      grep: withTags('@cross-browser'),
      use: { ...devices['Desktop Safari'], viewport },
      dependencies: ['setup'],
    },
  ],
});
