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

    const screenshotPath = await registrationPage.captureScreenshot(
      'SCN-REG-001',
      'TC-REG-001',
      testInfo.project.name,
    );
    await testInfo.attach('successful-validation-screenshot', {
      path: screenshotPath,
      contentType: 'image/png',
    });
  },
);
