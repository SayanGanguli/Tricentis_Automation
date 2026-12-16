import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BasePage } from '../base/base.page.js';
import { LoginPageLocators as locators } from '../helpers/locator.value.js';

export interface LoginData {
  invalidEmail: string;
  incorrectPassword: string;
  emailDomain: string;
}

interface LoginDataFile {
  login: LoginData;
}

const loginData = JSON.parse(
  readFileSync(new URL('../../../test-data/login.data.json', import.meta.url), 'utf8'),
) as LoginDataFile;

export class LoginPage extends BasePage {
  static readonly testData = loginData.login;

  static uniqueUnregisteredEmail(): string {
    return `login-unregistered-${randomUUID()}@${LoginPage.testData.emailDomain}`;
  }

  readonly email = this.getLoginLocator('email');
  readonly password = this.getLoginLocator('password');
  readonly loginButton = this.getLoginLocator('loginButton');
  readonly logoutLink = this.getLoginLocator('logoutLink');
  readonly invalidEmailMessage = this.getLoginLocator('invalidEmailMessage');
  readonly loginFailureMessage = this.getLoginLocator('loginFailureMessage');
  readonly unregisteredEmailMessage = this.getLoginLocator('unregisteredEmailMessage');
  readonly incorrectPasswordMessage = this.getLoginLocator('incorrectPasswordMessage');

  private getLoginLocator(name: keyof typeof locators) {
    const definition = locators[name];
    return this.factory.getLocator(definition.strategy, definition.value, definition.options);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async captureScreenshot(path: string): Promise<void> {
    await this.page.screenshot({ path, fullPage: true });
  }
}
