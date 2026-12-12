export const browserConfig = {
  headless: process.env.HEADLESS === "true" || !!process.env.CI,
  timeout: 30_000,
};
