import type { LocatorDefinition } from './locator.helper.js';

export const RegistrationPageLocators = {
  genderMale: { strategy: 'role', value: 'radio', options: { name: 'Male', exact: true } },
  genderFemale: { strategy: 'role', value: 'radio', options: { name: 'Female', exact: true } },
  firstName: { strategy: 'label', value: 'First name:' },
  lastName: { strategy: 'label', value: 'Last name:' },
  email: { strategy: 'label', value: 'Email:' },
  password: { strategy: 'label', value: 'Password:', options: { exact: true } },
  confirmPassword: { strategy: 'label', value: 'Confirm password:' },
  registerButton: { strategy: 'role', value: 'button', options: { name: 'Register', exact: true } },
  completedHeading: {
    strategy: 'text',
    value: 'Your registration completed',
    options: { exact: true },
  },
  logoutLink: { strategy: 'role', value: 'link', options: { name: 'Log out', exact: true } },
} satisfies Record<string, LocatorDefinition>;

export const LoginPageLocators = {
  email: { strategy: 'label', value: 'Email:', options: { exact: true } },
  password: { strategy: 'label', value: 'Password:', options: { exact: true } },
  loginButton: { strategy: 'role', value: 'button', options: { name: 'Log in', exact: true } },
  logoutLink: { strategy: 'role', value: 'link', options: { name: 'Log out', exact: true } },
  invalidEmailMessage: {
    strategy: 'text',
    value: 'Please enter a valid email address.',
    options: { exact: true },
  },
  loginFailureMessage: {
    strategy: 'text',
    value: 'Login was unsuccessful. Please correct the errors and try again.',
    options: { exact: true },
  },
  unregisteredEmailMessage: {
    strategy: 'text',
    value: 'No customer account found',
    options: { exact: true },
  },
  incorrectPasswordMessage: {
    strategy: 'text',
    value: 'The credentials provided are incorrect',
    options: { exact: true },
  },
} satisfies Record<string, LocatorDefinition>;
