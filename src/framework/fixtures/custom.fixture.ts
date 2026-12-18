import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page.js';
import { RegistrationPage } from '../pages/registration.page.js';

export const test = base.extend<{
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
}>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

export { expect };
