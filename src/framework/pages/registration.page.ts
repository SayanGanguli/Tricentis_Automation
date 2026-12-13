import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BasePage } from '../base/base.page.js';
import { RegistrationPageLocators as locators } from '../helpers/locator.value.js';

export type RegistrationField = 'FirstName' | 'LastName' | 'Email' | 'Password' | 'ConfirmPassword';

export interface RegistrationRow {
  firstName: string;
  lastName: string;
  password: string;
  gender?: 'Male' | 'Female';
}

interface RegistrationData {
  registration: {
    emailDomain: string;
    validationRegistration: Pick<RegistrationRow, 'firstName' | 'lastName' | 'password'>;
    validRegistrations: RegistrationRow[];
    genderVariants: RegistrationRow[];
    genderUnselected: RegistrationRow;
    passwordLengthBoundaries: Array<{ length: number }>;
    emptyForm: object;
    missingRequiredField: Array<{ field: RegistrationField; expectedMessage: string }>;
    invalidEmails: string[];
    passwordMismatch: {
      password: string;
      confirmPassword: string;
      expectedMessage: string;
    };
    passwordFillCharacter: string;
    passwordMinLengthMessage: string;
    emailFormatMessage: string;
    duplicateEmail: RegistrationRow;
  };
}

const registrationData = JSON.parse(
  readFileSync(new URL('../../../test-data/registration.data.json', import.meta.url), 'utf8'),
) as RegistrationData;

export class RegistrationPage extends BasePage {
  static readonly testData = registrationData.registration;
  static readonly missingFieldTestIds: Record<RegistrationField, string> = {
    FirstName: 'TC-REG-006',
    LastName: 'TC-REG-007',
    Email: 'TC-REG-008',
    Password: 'TC-REG-009',
    ConfirmPassword: 'TC-REG-010',
  };

  static uniqueEmail(label: string): string {
    // Successful registrations persist, so each execution must use a fresh synthetic address.
    return `${label}-${randomUUID()}@${RegistrationPage.testData.emailDomain}`;
  }

  static passwordAtLength(length: number): string {
    return RegistrationPage.testData.passwordFillCharacter.repeat(length);
  }

  readonly body = this.getRegistrationLocator('body');
  readonly genderMale = this.getRegistrationLocator('genderMale');
  readonly genderFemale = this.getRegistrationLocator('genderFemale');
  readonly firstName = this.getRegistrationLocator('firstName');
  readonly lastName = this.getRegistrationLocator('lastName');
  readonly email = this.getRegistrationLocator('email');
  readonly password = this.getRegistrationLocator('password');
  readonly confirmPassword = this.getRegistrationLocator('confirmPassword');
  readonly registerButton = this.getRegistrationLocator('registerButton');
  readonly pageHeading = this.getRegistrationLocator('pageHeading');
  readonly completedHeading = this.getRegistrationLocator('completedHeading');
  readonly logoutLink = this.getRegistrationLocator('logoutLink');

  private getRegistrationLocator(name: keyof typeof locators) {
    const definition = locators[name];
    return this.factory.getLocator(definition.strategy, definition.value, definition.options);
  }

  async goto(): Promise<void> {
    await this.navigateTo('/register');
  }

  async fillRequiredFields(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string,
  ): Promise<void> {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(confirmPassword);
  }

  async fillValidRegistration(
    row: RegistrationRow,
    email: string,
    confirmPassword = row.password,
  ): Promise<void> {
    await this.fillRequiredFields(
      row.firstName,
      row.lastName,
      email,
      row.password,
      confirmPassword,
    );
    if (row.gender) {
      await this.selectGender(row.gender);
    }
  }

  async selectGender(gender: 'Male' | 'Female'): Promise<void> {
    if (gender === 'Male') {
      await this.genderMale.check();
      return;
    }
    await this.genderFemale.check();
  }

  async submit(): Promise<void> {
    await this.registerButton.click();
  }
}
