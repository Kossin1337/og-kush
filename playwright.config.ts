import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3222)

/** Runs against a production build: `yarn build` first, then `yarn e2e`. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    // The spinning bud is very slow without a GPU; motion has its own test.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: `yarn start -p ${port}`, port, reuseExistingServer: !process.env.CI },
})
