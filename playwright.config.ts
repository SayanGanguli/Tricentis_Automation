import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './src/test-cases',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : Number(process.env.RETRIES || 1),
  workers: process.env.CI ? 4 : Number(process.env.WORKERS || 3),
  outputDir: 'test-result/artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'test-result/html', open: 'never' }],
    ['./src/framework/util/structured-reporter.ts'],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://demowebshop.tricentis.com',
    headless: process.env.HEADLESS === 'true' || Boolean(process.env.CI),
    viewport: null,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'Chrome',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
        viewport: null,
        deviceScaleFactor: undefined,
        launchOptions: { args: ['--start-maximized'] },
      },
    },
    {
      name: 'Firefox',
      use: {
        ...devices['Desktop Firefox'],
        browserName: 'firefox',
        viewport: null,
        deviceScaleFactor: undefined,
      },
    },
  ],
});
