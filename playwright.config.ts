import { defineConfig, devices } from '@playwright/test'

// Runs against an already-running server (dev or production build):
//   E2E_BASE_URL=http://localhost:3000 pnpm test:e2e
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 180_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /layout\.e2e\.spec\.ts/ },
  ],
})
