import { defineConfig, devices } from '@playwright/test';

const APP = 'http://localhost:3456';
const MOCK = 'http://localhost:54321';

/**
 * End-to-end tests run the real app against a fake Supabase. They use the
 * Chrome already installed on the machine (and on GitHub's runners).
 */
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  retries: process.env.CI ? 1 : 0,
  use: { ...devices['Pixel 7'], channel: 'chrome', baseURL: APP, serviceWorkers: 'block' },
  webServer: [
    { command: 'node e2e/mock-supabase.mjs', port: 54321, reuseExistingServer: false },
    {
      command: 'npx next dev -p 3456',
      url: `${APP}/privacy`,
      timeout: 180_000,
      reuseExistingServer: false,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: MOCK,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      },
    },
  ],
});
