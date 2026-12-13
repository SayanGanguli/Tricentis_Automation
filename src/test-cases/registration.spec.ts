import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect } from '../framework/fixtures/custom.fixture.js';
import type { RegistrationPage } from '../framework/pages/registration.page.js';

type MissingField = 'FirstName' | 'LastName' | 'Email' | 'Password' | 'ConfirmPassword';

interface RegistrationRow {
  firstName: string;
  lastName: string;
  password: string;
  gender?: 'Male' | 'Female';
}

interface RegistrationData {
  registration: {
    emailDomain: string;
    validRegistrations: RegistrationRow[];
    genderVariants: RegistrationRow[];
    genderUnselected: RegistrationRow;
    passwordLengthBoundaries: Array<{ length: number }>;
    emptyForm: object;
    missingRequiredField: Array<{ field: MissingField; expectedMessage: string }>;
    invalidEmails: string[];
    passwordMismatch: { password: string; confirmPassword: string };
    duplicateEmail: RegistrationRow;
  };
}

const registrationData = JSON.parse(
  readFileSync(new URL('../../test-data/registration.data.json', import.meta.url), 'utf8'),
) as RegistrationData;
const data = registrationData.registration;

function uniqueEmail(label: string): string {
  return `${label}-${randomUUID()}@${data.emailDomain}`;
}

function passwordAtLength(length: number): string {
  return 'A'.repeat(Math.max(0, length));
}

async function fillValidRegistration(
  registrationPage: RegistrationPage,
  row: RegistrationRow,
  email: string,
  confirmPassword = row.password,
): Promise<void> {
  await registrationPage.fillRequiredFields(
    row.firstName,
    row.lastName,
    email,
    row.password,
    confirmPassword,
  );
  if (row.gender) {
    await registrationPage.selectGender(row.gender);
  }
}

test.describe('SCN-REG-001 Customer registration', () => {
  test('TC-REG-001 complete registration with valid data', async ({ registrationPage }) => {
    const row = data.validRegistrations[0] as RegistrationRow;
    await registrationPage.goto();
    await fillValidRegistration(registrationPage, row, uniqueEmail('registration'));
    await registrationPage.submit();

    await expect(registrationPage.completedHeading).toBeVisible();
    await expect(registrationPage.logoutLink).toBeVisible();
  });

  for (const row of data.genderVariants as RegistrationRow[]) {
    test(`TC-REG-002 register with ${row.gender} gender`, async ({ registrationPage }) => {
      await registrationPage.goto();
      await fillValidRegistration(
        registrationPage,
        row,
        uniqueEmail(`gender-${row.gender?.toLowerCase()}`),
      );
      await registrationPage.submit();

      await expect(registrationPage.completedHeading).toBeVisible();
      await expect(registrationPage.logoutLink).toBeVisible();
    });
  }

  test('TC-REG-003 submit without selecting gender', async ({ registrationPage }) => {
    const row = data.genderUnselected as RegistrationRow;
    await registrationPage.goto();
    await fillValidRegistration(registrationPage, row, uniqueEmail('gender-unselected'));
    await registrationPage.submit();

    await expect(registrationPage.completedHeading).toBeVisible();
    await expect(registrationPage.logoutLink).toBeVisible();
  });

  for (const boundary of data.passwordLengthBoundaries) {
    test(`TC-REG-004 password length boundary ${boundary.length}`, async ({ registrationPage }) => {
      await registrationPage.goto();
      const password = passwordAtLength(boundary.length);
      await registrationPage.fillRequiredFields(
        'Boundary',
        'Test',
        uniqueEmail(`password-${boundary.length}`),
        password,
        password,
      );
      await registrationPage.submit();

      if (boundary.length === 5) {
        await expect(registrationPage.pageHeading).toBeVisible();
        await expect(registrationPage.body).toContainText(
          'The password should have at least 6 characters.',
        );
      } else if (boundary.length === 6 || boundary.length === 999) {
        await expect(registrationPage.completedHeading).toBeVisible();
        await expect(registrationPage.logoutLink).toBeVisible();
      } else {
        await expect(registrationPage.pageHeading).toBeVisible();
        await expect(registrationPage.completedHeading).not.toBeVisible();
      }
    });
  }

  test('TC-REG-005 submit all required fields empty', async ({ registrationPage }) => {
    await registrationPage.goto();
    await registrationPage.submit();

    await expect(registrationPage.pageHeading).toBeVisible();
    await expect(registrationPage.body).toContainText('First name is required.');
    await expect(registrationPage.body).toContainText('Last name is required.');
    await expect(registrationPage.body).toContainText('Email is required.');
    await expect(registrationPage.body).toContainText('Password is required.');
  });

  const missingFieldTestIds: Record<MissingField, string> = {
    FirstName: 'TC-REG-006',
    LastName: 'TC-REG-007',
    Email: 'TC-REG-008',
    Password: 'TC-REG-009',
    ConfirmPassword: 'TC-REG-010',
  };

  for (const missing of data.missingRequiredField as Array<{
    field: MissingField;
    expectedMessage: string;
  }>) {
    test(`${missingFieldTestIds[missing.field]} omit ${missing.field}`, async ({ registrationPage }) => {
      await registrationPage.goto();
      const values: Record<MissingField, string> = {
        FirstName: '',
        LastName: 'Test',
        Email: uniqueEmail('missing-first-name'),
        Password: 'Missing123!',
        ConfirmPassword: 'Missing123!',
      };

      if (missing.field === 'LastName') values.LastName = '';
      if (missing.field === 'Email') values.Email = '';
      if (missing.field === 'Password') {
        values.Password = '';
        values.ConfirmPassword = 'Missing123!';
      }
      if (missing.field === 'ConfirmPassword') values.ConfirmPassword = '';

      await registrationPage.fillRequiredFields(
        values.FirstName,
        values.LastName,
        values.Email,
        values.Password,
        values.ConfirmPassword,
      );
      await registrationPage.submit();

      await expect(registrationPage.pageHeading).toBeVisible();
      await expect(registrationPage.body).toContainText(missing.expectedMessage);
    });
  }

  for (const invalidEmail of data.invalidEmails) {
    test(`TC-REG-011 reject invalid email ${invalidEmail}`, async ({ registrationPage }) => {
      await registrationPage.goto();
      await registrationPage.fillRequiredFields(
        'Invalid',
        'Email',
        invalidEmail,
        'Invalid123!',
        'Invalid123!',
      );
      await registrationPage.submit();

      await expect(registrationPage.pageHeading).toBeVisible();
      await expect(registrationPage.body).toContainText('Wrong email');
    });
  }

  test('TC-REG-012 reject mismatching passwords', async ({ registrationPage }) => {
    await registrationPage.goto();
    await registrationPage.fillRequiredFields(
      'Mismatch',
      'Test',
      uniqueEmail('password-mismatch'),
      data.passwordMismatch.password,
      data.passwordMismatch.confirmPassword,
    );
    await registrationPage.submit();

    await expect(registrationPage.pageHeading).toBeVisible();
    await expect(registrationPage.body).toContainText(
      'The password and confirmation password do not match.',
    );
  });

  test('TC-REG-013 reject re-registration with an existing email', async ({ registrationPage }) => {
    const row = data.duplicateEmail as RegistrationRow;
    const existingEmail = uniqueEmail('duplicate');

    await test.step('Create the controlled account', async () => {
      await registrationPage.goto();
      await fillValidRegistration(registrationPage, row, existingEmail);
      await registrationPage.submit();
      await expect(registrationPage.completedHeading).toBeVisible();
      await expect(registrationPage.logoutLink).toBeVisible();
    });

    await test.step('Attempt to register the existing email again', async () => {
      await registrationPage.goto();
      await fillValidRegistration(registrationPage, row, existingEmail);
      await registrationPage.submit();

      await expect(registrationPage.pageHeading).toBeVisible();
      await expect(registrationPage.completedHeading).not.toBeVisible();
    });
  });
});
