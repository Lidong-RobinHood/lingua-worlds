import { defineConfig, devices } from '@playwright/test';

// TEST_PLAN §7: WebKit iPhone + Chromium Pixel profiles. Locally only Chromium may be installed;
// set E2E_PROJECTS=chromium to run one engine. CI installs both.
const only = process.env.E2E_PROJECTS?.split(',');
// E2E_PORT lets parallel checkouts run their own preview server (default 4174).
const port = Number(process.env.E2E_PORT ?? 4174);
const projects = [
  // fake microphone for push-to-talk and shadowing: Chromium-only flags (WebKit refuses to start with them)
  { name: 'chromium', use: { ...devices['Pixel 7'], permissions: ['microphone'], launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } } },
  { name: 'webkit', use: { ...devices['iPhone 14'] } },
].filter((p) => !only || only.includes(p.name));

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}/lingua-worlds/`, trace: 'off' },
  projects,
  webServer: {
    command: `pnpm build && pnpm preview --port ${port} --strictPort`,
    env: { VITE_BASE: '/lingua-worlds/' },
    url: `http://localhost:${port}/lingua-worlds/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
