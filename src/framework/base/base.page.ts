import type { Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LocatorFactory } from '../helpers/locator.helper.js';

export abstract class BasePage {
  protected readonly page: Page;
  protected readonly factory: LocatorFactory;

  constructor(page: Page) {
    this.page = page;
    this.factory = new LocatorFactory(page);
  }

  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async captureScreenshot(
    scenarioId: string,
    testCaseId: string,
    projectName: string,
  ): Promise<string> {
    const screenshotDirectory = resolve('test-result', 'screenshots');
    await mkdir(screenshotDirectory, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeProject = projectName.replace(/[^a-zA-Z0-9_-]/g, '-');
    const screenshotPath = resolve(
      screenshotDirectory,
      `${scenarioId}_${testCaseId}_${safeProject}_${timestamp}.png`,
    );
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    return screenshotPath;
  }
}
