import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test, expect } from '../framework/fixtures/custom.fixture.js';
import { RegistrationPage } from '../framework/pages/registration.page.js';

test(
  'Successful creation of a new user',
  {
    tag: ['@registration', '@SCN-REG-001', '@TC-REG-001'],
  },
  async ({ registrationPage }, testInfo) => {
    const data = RegistrationPage.testData;
    await registrationPage.goto();
    await registrationPage.register(data, RegistrationPage.uniqueEmail());

    await expect(registrationPage.completedHeading).toBeVisible();
    await expect(registrationPage.logoutLink).toBeVisible();

    const screenshotDirectory = resolve('test-result', 'screenshots');
    await mkdir(screenshotDirectory, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = resolve(
      screenshotDirectory,
      `SCN-REG-001_TC-REG-001_${testInfo.project.name}_${timestamp}.png`,
    );
    await registrationPage.captureScreenshot(screenshotPath);
    await testInfo.attach('successful-validation-screenshot', {
      path: screenshotPath,
      contentType: 'image/png',
    });
  },
);
