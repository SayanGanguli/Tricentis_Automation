import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '../framework/fixtures/custom.fixture.js';
import { LoginPage } from '../framework/pages/login.page.js';
import { RegistrationPage } from '../framework/pages/registration.page.js';

async function createRegisteredAccount(
  registrationPage: RegistrationPage,
): Promise<{ email: string; password: string }> {
  const email = RegistrationPage.uniqueEmail();
  const { password } = RegistrationPage.testData;

  await registrationPage.goto();
  await registrationPage.register(RegistrationPage.testData, email);
  await expect(registrationPage.completedHeading).toBeVisible();
  await expect(registrationPage.logoutLink).toBeVisible();
  await registrationPage.logoutLink.click();

  return { email, password };
}

test(
  'LOGIN-001: Successful login with valid registered credentials',
  {
    tag: ['@login', '@SCN-LOG-001', '@TC-LOG-001', '@LOGIN-001'],
  },
  async ({ loginPage, registrationPage }, testInfo) => {
    const credentials = await createRegisteredAccount(registrationPage);

    await loginPage.goto();
    await loginPage.login(credentials.email, credentials.password);

    await expect(loginPage.logoutLink).toBeVisible();

    const screenshotDirectory = resolve('test-result', 'screenshots');
    await mkdir(screenshotDirectory, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = resolve(
      screenshotDirectory,
      `SCN-LOG-001_TC-LOG-001_${testInfo.project.name}_${timestamp}.png`,
    );
    await loginPage.captureScreenshot(screenshotPath);
    await testInfo.attach('successful-validation-screenshot', {
      path: screenshotPath,
      contentType: 'image/png',
    });
  },
);

test(
  'LOGIN-002: Login with an invalid email address',
  {
    tag: ['@login', '@SCN-LOG-001', '@TC-LOG-002', '@LOGIN-002'],
  },
  async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(LoginPage.testData.invalidEmail, LoginPage.testData.incorrectPassword);

    await expect(loginPage.invalidEmailMessage).toBeVisible();
    await expect(loginPage.invalidEmailMessage).toHaveText('Please enter a valid email address.');
    await expect(loginPage.logoutLink).toHaveCount(0);
  },
);

test(
  'LOGIN-003: Login with an incorrect password',
  {
    tag: ['@login', '@SCN-LOG-001', '@TC-LOG-003', '@LOGIN-003'],
  },
  async ({ loginPage, registrationPage }) => {
    const credentials = await createRegisteredAccount(registrationPage);
    expect(LoginPage.testData.incorrectPassword).not.toBe(credentials.password);

    await loginPage.goto();
    await loginPage.login(credentials.email, LoginPage.testData.incorrectPassword);

    await expect(loginPage.loginFailureMessage).toBeVisible();
    await expect(loginPage.incorrectPasswordMessage).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  },
);

test(
  'LOGIN-004: Login with an unregistered email address',
  {
    tag: ['@login', '@SCN-LOG-001', '@TC-LOG-004', '@LOGIN-004'],
  },
  async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(
      LoginPage.uniqueUnregisteredEmail(),
      LoginPage.testData.incorrectPassword,
    );

    await expect(loginPage.loginFailureMessage).toBeVisible();
    await expect(loginPage.unregisteredEmailMessage).toBeVisible();
    await expect(loginPage.logoutLink).toHaveCount(0);
  },
);
