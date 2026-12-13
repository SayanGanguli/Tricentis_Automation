import { test, expect } from '../framework/fixtures/custom.fixture.js';
import { RegistrationPage, type RegistrationField } from '../framework/pages/registration.page.js';

test.describe('SCN-REG-001 Customer registration', () => {
  test('TC-REG-001 complete registration with valid data', async ({ registrationPage }) => {
    const row = RegistrationPage.testData.validRegistrations[0];
    await registrationPage.goto();
    await registrationPage.fillValidRegistration(row, RegistrationPage.uniqueEmail('registration'));
    await registrationPage.submit();

    await expect(registrationPage.completedHeading).toBeVisible();
    await expect(registrationPage.logoutLink).toBeVisible();
  });

  for (const row of RegistrationPage.testData.genderVariants) {
    test(`TC-REG-002 register with ${row.gender} gender`, async ({ registrationPage }) => {
      await registrationPage.goto();
      await registrationPage.fillValidRegistration(
        row,
        RegistrationPage.uniqueEmail(`gender-${row.gender?.toLowerCase()}`),
      );
      await registrationPage.submit();

      await expect(registrationPage.completedHeading).toBeVisible();
      await expect(registrationPage.logoutLink).toBeVisible();
    });
  }

  test('TC-REG-003 submit without selecting gender', async ({ registrationPage }) => {
    const row = RegistrationPage.testData.genderUnselected;
    await registrationPage.goto();
    await registrationPage.fillValidRegistration(
      row,
      RegistrationPage.uniqueEmail('gender-unselected'),
    );
    await registrationPage.submit();

    await expect(registrationPage.completedHeading).toBeVisible();
    await expect(registrationPage.logoutLink).toBeVisible();
  });

  for (const boundary of RegistrationPage.testData.passwordLengthBoundaries) {
    test(`TC-REG-004 password length boundary ${boundary.length}`, async ({ registrationPage }) => {
      await registrationPage.goto();
      const password = RegistrationPage.passwordAtLength(boundary.length);
      await registrationPage.fillRequiredFields(
        RegistrationPage.testData.validationRegistration.firstName,
        RegistrationPage.testData.validationRegistration.lastName,
        RegistrationPage.uniqueEmail(`password-${boundary.length}`),
        password,
        password,
      );
      await registrationPage.submit();

      if (boundary.length === 5) {
        await expect(registrationPage.pageHeading).toBeVisible();
        await expect(registrationPage.body).toContainText(
          RegistrationPage.testData.passwordMinLengthMessage,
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
    for (const requiredField of RegistrationPage.testData.missingRequiredField) {
      await expect(registrationPage.body).toContainText(requiredField.expectedMessage);
    }
  });

  for (const missing of RegistrationPage.testData.missingRequiredField) {
    test(`${RegistrationPage.missingFieldTestIds[missing.field]} omit ${missing.field}`, async ({
      registrationPage,
    }) => {
      await registrationPage.goto();
      const values: Record<RegistrationField, string> = {
        FirstName: RegistrationPage.testData.validationRegistration.firstName,
        LastName: RegistrationPage.testData.validationRegistration.lastName,
        Email: RegistrationPage.uniqueEmail(`missing-${missing.field.toLowerCase()}`),
        Password: RegistrationPage.testData.validationRegistration.password,
        ConfirmPassword: RegistrationPage.testData.validationRegistration.password,
      };

      values[missing.field] = '';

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

  for (const invalidEmail of RegistrationPage.testData.invalidEmails) {
    test(`TC-REG-011 reject invalid email ${invalidEmail}`, async ({ registrationPage }) => {
      await registrationPage.goto();
      await registrationPage.fillRequiredFields(
        RegistrationPage.testData.validationRegistration.firstName,
        RegistrationPage.testData.validationRegistration.lastName,
        invalidEmail,
        RegistrationPage.testData.validationRegistration.password,
        RegistrationPage.testData.validationRegistration.password,
      );
      await registrationPage.submit();

      await expect(registrationPage.pageHeading).toBeVisible();
      await expect(registrationPage.body).toContainText(
        RegistrationPage.testData.emailFormatMessage,
      );
    });
  }

  test('TC-REG-012 reject mismatching passwords', async ({ registrationPage }) => {
    await registrationPage.goto();
    await registrationPage.fillRequiredFields(
      RegistrationPage.testData.validationRegistration.firstName,
      RegistrationPage.testData.validationRegistration.lastName,
      RegistrationPage.uniqueEmail('password-mismatch'),
      RegistrationPage.testData.passwordMismatch.password,
      RegistrationPage.testData.passwordMismatch.confirmPassword,
    );
    await registrationPage.submit();

    await expect(registrationPage.pageHeading).toBeVisible();
    await expect(registrationPage.body).toContainText(
      RegistrationPage.testData.passwordMismatch.expectedMessage,
    );
  });

  test('TC-REG-013 reject re-registration with an existing email', async ({ registrationPage }) => {
    const row = RegistrationPage.testData.duplicateEmail;
    const existingEmail = RegistrationPage.uniqueEmail('duplicate');

    await test.step('Create the controlled account', async () => {
      await registrationPage.goto();
      await registrationPage.fillValidRegistration(row, existingEmail);
      await registrationPage.submit();
      await expect(registrationPage.completedHeading).toBeVisible();
      await expect(registrationPage.logoutLink).toBeVisible();
    });

    await test.step('Attempt to register the existing email again', async () => {
      await registrationPage.goto();
      await registrationPage.fillValidRegistration(row, existingEmail);
      await registrationPage.submit();

      await expect(registrationPage.pageHeading).toBeVisible();
      await expect(registrationPage.completedHeading).not.toBeVisible();
    });
  });
});
