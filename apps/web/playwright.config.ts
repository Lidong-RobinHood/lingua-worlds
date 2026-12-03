import { defineConfig, devices } from '@playwright/test';

// TEST_PLAN §7: WebKit iPhone + Chromium Pixel profiles. Locally only Chromium may be installed;
// set E2E_PROJECTS=chromium to run one engine. CI installs both.
const only = process.env.E2E_PROJECTS?.split(',');
const projects = [
  { name: 'chromium', use: { ...devices['Pixel 7'] } },
  { name: 'webkit', use: { ...devices['iPhone 14'] } },
].filter((p) => !only || only.includes(p.name));

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4174/lingua-worlds/', trace: 'off' },
  projects,
  webServer: {
    command: 'pnpm build && pnpm preview --port 4174 --strictPort',
    env: { VITE_BASE: '/lingua-worlds/' },
    url: 'http://localhost:4174/lingua-worlds/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
