import type { Page } from '@playwright/test';

export async function waitForDomContentLoaded(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
}
