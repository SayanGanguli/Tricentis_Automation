import type { Locator, Page } from '@playwright/test';

export type LocatorStrategy =
  'text' | 'role' | 'label' | 'placeholder' | 'alt' | 'testId' | 'selector';

type RoleName = Parameters<Page['getByRole']>[0];

export type LocatorDefinition =
  | {
      strategy: 'text';
      value: string | RegExp;
      options?: Parameters<Page['getByText']>[1];
    }
  | {
      strategy: 'role';
      value: RoleName;
      options?: Parameters<Page['getByRole']>[1];
    }
  | {
      strategy: 'label';
      value: string | RegExp;
      options?: Parameters<Page['getByLabel']>[1];
    }
  | {
      strategy: 'placeholder';
      value: string | RegExp;
      options?: Parameters<Page['getByPlaceholder']>[1];
    }
  | {
      strategy: 'alt';
      value: string | RegExp;
      options?: Parameters<Page['getByAltText']>[1];
    }
  | {
      strategy: 'testId';
      value: string;
    }
  | {
      strategy: 'selector';
      value: string;
      options?: Parameters<Page['locator']>[1];
    };

export class LocatorFactory {
  constructor(private readonly page: Page) {}

  getLocator(definition: LocatorDefinition): Locator {
    switch (definition.strategy) {
      case 'text':
        return this.page.getByText(definition.value, definition.options);
      case 'role':
        return this.page.getByRole(definition.value, definition.options);
      case 'label':
        return this.page.getByLabel(definition.value, definition.options);
      case 'placeholder':
        return this.page.getByPlaceholder(definition.value, definition.options);
      case 'alt':
        return this.page.getByAltText(definition.value, definition.options);
      case 'testId':
        return this.page.getByTestId(definition.value);
      case 'selector':
        return this.page.locator(definition.value, definition.options);
    }
  }
}
