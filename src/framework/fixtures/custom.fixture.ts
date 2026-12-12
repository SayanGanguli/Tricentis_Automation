import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page.js';
import { OrderPage } from '../pages/order.page.js';

export const test = base.extend<{
  loginPage: LoginPage;
  orderPage: OrderPage;
}>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  orderPage: async ({ page }, use) => {
    await use(new OrderPage(page));
  },
});

export { expect };
