import { expect, test as base } from '@playwright/test';
import { RegistrationPage } from '../pages/registration.page.js';

export const test = base.extend<{ registrationPage: RegistrationPage }>({
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

export { expect };
