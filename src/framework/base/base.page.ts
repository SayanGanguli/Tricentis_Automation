import type { Page } from '@playwright/test';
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
}
