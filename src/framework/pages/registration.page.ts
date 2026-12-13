import { BasePage } from '../base/base.page.js';

export class RegistrationPage extends BasePage {
  readonly body = this.page.locator('body');
  readonly genderMale = this.page.getByRole('radio', { name: 'Male', exact: true });
  readonly genderFemale = this.page.getByRole('radio', { name: 'Female', exact: true });
  readonly firstName = this.page.getByRole('textbox', { name: 'First name:' });
  readonly lastName = this.page.getByRole('textbox', { name: 'Last name:' });
  readonly email = this.page.getByRole('textbox', { name: 'Email:' });
  readonly password = this.page.getByRole('textbox', { name: 'Password:', exact: true });
  readonly confirmPassword = this.page.getByRole('textbox', { name: 'Confirm password:' });
  readonly registerButton = this.page.getByRole('button', { name: 'Register' });
  readonly pageHeading = this.page.getByRole('heading', { name: 'Register', level: 1 });
  readonly completedHeading = this.page.getByText('Your registration completed');
  readonly logoutLink = this.page.getByRole('link', { name: 'Log out' });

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
