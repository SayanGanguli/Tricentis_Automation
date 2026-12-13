import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page.js';
import { OrderPage } from '../pages/order.page.js';
import { RegistrationPage } from '../pages/registration.page.js';

export const test = base.extend<{
  loginPage: LoginPage;
  orderPage: OrderPage;
  registrationPage: RegistrationPage;
}>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  orderPage: async ({ page }, use) => {
    await use(new OrderPage(page));
  },
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

export { expect };
