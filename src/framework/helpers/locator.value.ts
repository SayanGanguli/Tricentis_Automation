import type { LocatorStrategy } from './locator.helper.js';

type LocatorDefinition = {
  strategy: LocatorStrategy;
  value: string;
  options: Record<string, unknown>;
};

function locator(
  strategy: LocatorStrategy,
  value: string,
  options: Record<string, unknown> = {},
): LocatorDefinition {
  return { strategy, value, options };
}

export const RegistrationPageLocators = {
  genderMale: locator('role', 'radio', { name: 'Male', exact: true }),
  genderFemale: locator('role', 'radio', { name: 'Female', exact: true }),
  firstName: locator('label', 'First name:'),
  lastName: locator('label', 'Last name:'),
  email: locator('label', 'Email:'),
  password: locator('label', 'Password:', { exact: true }),
  confirmPassword: locator('label', 'Confirm password:'),
  registerButton: locator('role', 'button', { name: 'Register', exact: true }),
  completedHeading: locator('text', 'Your registration completed', { exact: true }),
  logoutLink: locator('role', 'link', { name: 'Log out', exact: true }),
} satisfies Record<string, LocatorDefinition>;

export const LoginPageLocators = {
  email: locator('label', 'Email:', { exact: true }),
  password: locator('label', 'Password:', { exact: true }),
  loginButton: locator('role', 'button', { name: 'Log in', exact: true }),
  logoutLink: locator('role', 'link', { name: 'Log out', exact: true }),
  invalidEmailMessage: locator('text', 'Please enter a valid email address.', { exact: true }),
  loginFailureMessage: locator(
    'text',
    'Login was unsuccessful. Please correct the errors and try again.',
    { exact: true },
  ),
  unregisteredEmailMessage: locator('text', 'No customer account found', { exact: true }),
  incorrectPasswordMessage: locator('text', 'The credentials provided are incorrect', {
    exact: true,
  }),
} satisfies Record<string, LocatorDefinition>;
