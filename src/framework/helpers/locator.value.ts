import type { LocatorStrategy } from './locator.helper.js';

type RegistrationLocator = {
  strategy: LocatorStrategy;
  value: string;
  options: Record<string, unknown>;
};

function locator(
  strategy: LocatorStrategy,
  value: string,
  options: Record<string, unknown> = {},
): RegistrationLocator {
  return { strategy, value, options };
}

export const RegistrationPageLocators = {
  body: locator('selector', 'body'),
  genderMale: locator('role', 'radio', { name: 'Male', exact: true }),
  genderFemale: locator('role', 'radio', { name: 'Female', exact: true }),
  firstName: locator('label', 'First name:'),
  lastName: locator('label', 'Last name:'),
  email: locator('label', 'Email:'),
  password: locator('label', 'Password:', { exact: true }),
  confirmPassword: locator('label', 'Confirm password:'),
  registerButton: locator('role', 'button', { name: 'Register', exact: true }),
  pageHeading: locator('role', 'heading', { name: 'Register', level: 1 }),
  completedHeading: locator('text', 'Your registration completed', { exact: true }),
  logoutLink: locator('role', 'link', { name: 'Log out', exact: true }),
} satisfies Record<string, RegistrationLocator>;
