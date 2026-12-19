import { defineConfig } from '@playwright/test';

// On Windows the downloaded Chromium headless shell can be blocked by local
// policy, so default to the installed Microsoft Edge channel there. CI and
// other systems use Playwright's bundled Chromium. Override with PW_CHANNEL.
const channel = process.env.PW_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173/fileflow-tools/',
    viewport: { width: 1360, height: 900 },
    acceptDownloads: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...(channel ? { channel } : {}),
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173/fileflow-tools/',
    // Always start a fresh preview server for the current build, unless
    // explicitly reusing one during local debugging (PW_REUSE_SERVER=1).
    reuseExistingServer: process.env.PW_REUSE_SERVER === '1',
    timeout: 120_000,
  },
  outputDir: 'test-results/',
});
