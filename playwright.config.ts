import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

// Load environment variables from the .env file.
dotenv.config();

export default defineConfig({
  // Test file location.
  testDir: "./src/test-cases",

  // Connect the global setup and teardown files.
  globalSetup: "./src/setup/global.setup.ts",
  globalTeardown: "./src/setup/global.teardown.ts",

  // Parallel execution settings.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : Number(process.env.RETRIES || 1),
  workers: process.env.CI ? 4 : Number(process.env.WORKERS || 3),

  // Generate list, HTML, and JSON reports for test diagnostics.
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "test-results/results.json" }],
  ],

  use: {
    baseURL: process.env.BASE_URL || "https://demowebshop.tricentis.com",
    headless: process.env.HEADLESS === "true" || !!process.env.CI,
    viewport: null,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  // Cross-browser testing configuration.
  projects: [
    {
      name: "Chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: null,
        deviceScaleFactor: undefined,
        launchOptions: { args: ["--start-maximized"] },
      },
    },
    {
      name: "Firefox",
      use: {
        ...devices["Desktop Firefox"],
        viewport: null,
        launchOptions: { args: ["-kiosk"] },
      },
    },
    {
      name: "WebKit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
