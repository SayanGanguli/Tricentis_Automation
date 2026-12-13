import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BasePage } from '../base/base.page.js';
import { RegistrationPageLocators as locators } from '../helpers/locator.value.js';

export interface RegistrationData {
  emailDomain: string;
  firstName: string;
  lastName: string;
  password: string;
  gender: 'Male' | 'Female';
}

interface RegistrationDataFile {
  registration: RegistrationData;
}

const registrationData = JSON.parse(
  readFileSync(new URL('../../../test-data/registration.data.json', import.meta.url), 'utf8'),
) as RegistrationDataFile;

export class RegistrationPage extends BasePage {
  static readonly testData = registrationData.registration;

  static uniqueEmail(): string {
    return `registration-${randomUUID()}@${RegistrationPage.testData.emailDomain}`;
  }

  readonly genderMale = this.getRegistrationLocator('genderMale');
  readonly genderFemale = this.getRegistrationLocator('genderFemale');
  readonly firstName = this.getRegistrationLocator('firstName');
  readonly lastName = this.getRegistrationLocator('lastName');
  readonly email = this.getRegistrationLocator('email');
  readonly password = this.getRegistrationLocator('password');
  readonly confirmPassword = this.getRegistrationLocator('confirmPassword');
  readonly registerButton = this.getRegistrationLocator('registerButton');
  readonly completedHeading = this.getRegistrationLocator('completedHeading');
  readonly logoutLink = this.getRegistrationLocator('logoutLink');

  private getRegistrationLocator(name: keyof typeof locators) {
    const definition = locators[name];
    return this.factory.getLocator(definition.strategy, definition.value, definition.options);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/register');
  }

  async register(data: RegistrationData, email: string): Promise<void> {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.email.fill(email);
    await this.password.fill(data.password);
    await this.confirmPassword.fill(data.password);
    await (data.gender === 'Male' ? this.genderMale : this.genderFemale).check();
    await this.registerButton.click();
  }

  async captureScreenshot(path: string): Promise<void> {
    await this.page.screenshot({ path, fullPage: true });
  }
}
