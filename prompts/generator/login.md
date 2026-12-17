# Login Generation Prompt

- **Scenario ID:** SCN-LOG-001 — Login functionality.
- **Approved plan:** `src/test-plans/login-test-plan.md`.
- Generate the four approved tagged cases TC-LOG-001 through TC-LOG-004 in
  `src/test-cases/login.spec.ts`; do not add or remove scenarios.
- Reuse `RegistrationPage` and `test-data/registration.data.json` to create
  isolated synthetic accounts for the successful-login and incorrect-password
  cases. Do not modify Registration behavior or reuse a shared registered
  account.
- Use `LoginPage`, the existing `BasePage`, `LocatorFactory`, and custom
  fixture. Keep all assertions in the test specification and use retrying
  Playwright assertions.
- The live Playwright accessibility snapshot confirmed labels `Email:` and
  `Password:`, the `Log in` button, and the authenticated `Log out` link.
  Observed validation text:
  - Malformed email: `Please enter a valid email address.`
  - Unregistered email: `Login was unsuccessful. Please correct the errors and try again.` and `No customer account found`
  - Incorrect password for a registered synthetic account: `Login was unsuccessful. Please correct the errors and try again.` and `The credentials provided are incorrect`
- Keep inputs in `test-data/login.data.json`; generate unique unregistered
  email addresses per run. Do not hardcode a registered user's credentials.
- Keep execution scoped to Chrome and Firefox and preserve the framework's report/artifact
  behavior.
