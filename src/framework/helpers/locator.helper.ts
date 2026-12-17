import type { Locator, Page } from '@playwright/test';

export type LocatorStrategy =
  'text' | 'role' | 'label' | 'placeholder' | 'alt' | 'testId' | 'selector';

export class LocatorFactory {
  constructor(private readonly page: Page) {}

  getLocator(
    strategy: 'text',
    value: string | RegExp,
    options?: Parameters<Page['getByText']>[1],
  ): Locator;
  getLocator(strategy: 'role', value: string, options?: Parameters<Page['getByRole']>[1]): Locator;
  getLocator(
    strategy: 'label',
    value: string | RegExp,
    options?: Parameters<Page['getByLabel']>[1],
  ): Locator;
  getLocator(
    strategy: 'placeholder',
    value: string | RegExp,
    options?: Parameters<Page['getByPlaceholder']>[1],
  ): Locator;
  getLocator(
    strategy: 'alt',
    value: string | RegExp,
    options?: Parameters<Page['getByAltText']>[1],
  ): Locator;
  getLocator(strategy: 'testId', value: string): Locator;
  getLocator(
    strategy: 'selector',
    value: string,
    options?: Parameters<Page['locator']>[1],
  ): Locator;
  getLocator(strategy: LocatorStrategy, value: string | RegExp, options?: object): Locator;
  getLocator(strategy: LocatorStrategy, value: string | RegExp, options?: object): Locator {
    switch (strategy) {
      case 'text':
        return this.page.getByText(value, options as Parameters<Page['getByText']>[1]);
      case 'role': {
        if (typeof value !== 'string') {
          throw new TypeError('The role strategy requires a string value.');
        }
        return this.page.getByRole(
          value as Parameters<Page['getByRole']>[0],
          options as Parameters<Page['getByRole']>[1],
        );
      }
      case 'label':
        return this.page.getByLabel(value, options as Parameters<Page['getByLabel']>[1]);
      case 'placeholder':
        return this.page.getByPlaceholder(
          value,
          options as Parameters<Page['getByPlaceholder']>[1],
        );
      case 'alt':
        return this.page.getByAltText(value, options as Parameters<Page['getByAltText']>[1]);
      case 'testId':
        if (typeof value !== 'string') {
          throw new TypeError('The testId strategy requires a string value.');
        }
        return this.page.getByTestId(value);
      case 'selector':
        if (typeof value !== 'string') {
          throw new TypeError('The selector strategy requires a string value.');
        }
        return this.page.locator(value, options as Parameters<Page['locator']>[1]);
      default: {
        const unsupported = strategy as never;
        throw new TypeError(`Unsupported locator strategy: ${String(unsupported)}.`);
      }
    }
  }
}
