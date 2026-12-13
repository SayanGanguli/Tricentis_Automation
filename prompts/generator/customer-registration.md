# Customer Registration Generator Prompt

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Customer registration
- **Approved Test Plan:** `src/test-plans/registration-test-plan.md`
- **Source Test Cases:** TC-REG-001 through TC-REG-013

## Requirements

- Generate or maintain registration automation against `https://demowebshop.tricentis.com/register`.
- Reuse `RegistrationPage`, `custom.fixture.ts`, and external JSON test data.
- Use unique Yopmail-domain addresses for every account-creating registration.
- Preserve the approved unverified-behavior boundaries: do not assert an exact duplicate-email message or unverified 1000-character server behavior.
- Keep validation assertions limited to behavior observed live or explicitly declared in the approved plan.
- The duplicate-email case must create a controlled account within the test and then attempt that same email sequentially.
- Validate Chromium, Firefox, and WebKit where supported by the existing Playwright configuration.
