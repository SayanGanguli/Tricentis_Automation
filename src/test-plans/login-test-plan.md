# Login Functionality Test Plan

## Repository and application analysis

- **Scenario ID:** SCN-LOG-001
- **Application:** Tricentis Demo Web Shop — `https://demowebshop.tricentis.com/login`
- **Browser:** Chrome (Playwright Chromium) and Firefox, both configured projects.
- **Framework:** `BasePage` exposes navigation and a `LocatorFactory`; locator definitions are maintained in `src/framework/helpers/locator.value.ts`. `RegistrationPage` reads `test-data/registration.data.json` and generates unique synthetic emails. The current fixture exposes `registrationPage`.
- **Assertions and reporting:** Assertions belong in test cases. The configured reporter records scenario/test-case tags and execution results under `test-result/`.
- **Login page inspection:** A live page/HTML retrieval showed the page heading “Welcome, Please Sign In!”, a “Returning Customer” section, labeled Email and Password inputs, a “Remember me?” checkbox, “Forgot password?” link, and “Log in” submit control. This was not a Playwright accessibility snapshot.
- **Validation behavior:** Live Playwright MCP inspection verified the malformed-email message `Please enter a valid email address.`, the unregistered-email summary `Login was unsuccessful. Please correct the errors and try again.` with detail `No customer account found`, and the incorrect-password summary with detail `The credentials provided are incorrect`. The post-login URL is not assumed; authenticated state is represented by the visible `Log out` link.

## Common execution and data rules

- Every test case is independently executable and may run in parallel.
- For cases needing a registered account, create a fresh synthetic account in that test using the existing Registration page flow and data, then log out before testing login. Do not change Registration behavior. Generate a distinct email per case/run; never depend on an account left by another test.
- Use `test-data/registration.data.json` for the synthetic account's registration values and password. Do not place real credentials in source or test data.
- Add `test-data/login.data.json` for non-secret login inputs: a malformed email string, a wrong password distinct from the generated account password, and an email domain/value source for a unique syntactically valid but unregistered email. Generate unique email local parts at runtime. Do not store a valid user's email/password in this file.
- Each test must carry `@login`, `@SCN-LOG-001`, and its unique `@TC-LOG-00N` tag.

## Positive scenario

### Successful login with valid registered credentials

- **Test Case ID:** TC-LOG-001
- **Objective:** Verify that a newly registered synthetic user can sign in with the same valid credentials.
- **Preconditions:**
  - The Login page is available.
  - In this test's setup, create a new account using existing registration test data and a unique email; verify setup succeeds and log out.
- **Test Data Reference:** `test-data/registration.data.json`; generate the email using the existing unique-email convention. No shared or hardcoded account credentials.
- **Execution:** Parallel-safe; account setup is isolated to this test.
- **Execution Steps:**
  1. Create the synthetic account through the existing Registration page flow and log out.
  2. Open `/login`.
  3. Enter that account's email and password, then submit Log in.
  4. Verify the authenticated state.
- **Expected Results:**
  - The submitted credentials are accepted and the user is authenticated.
  - **Not Verified:** The observed post-login URL/content. Prefer verifying an authenticated-state indicator such as the visible Log out link after confirming it in the live page snapshot; do not assume an exact redirect or welcome message.

## Negative scenarios

### Login with an invalid email address

- **Test Case ID:** TC-LOG-002
- **Objective:** Verify that malformed email input does not authenticate a user and receives validation feedback.
- **Preconditions:** The Login page is available; no registered account is required.
- **Test Data Reference:** Malformed email value from `test-data/login.data.json`; use a syntactically invalid address distinct from the unregistered-address case.
- **Execution:** Parallel-safe; no shared account state.
- **Execution Steps:**
  1. Open `/login`.
  2. Enter the malformed email and a non-empty password value from the test data.
  3. Submit Log in.
  4. Verify the user remains unauthenticated and observe the resulting validation feedback.
- **Expected Results:**
  - Authentication is not granted; the login form remains available and validation/error feedback is shown.
  - Verified exact inline message: `Please enter a valid email address.`.

### Login with an incorrect password

- **Test Case ID:** TC-LOG-003
- **Objective:** Verify that an incorrect password is rejected for a known registered account.
- **Preconditions:**
  - The Login page is available.
  - In this test's setup, create a fresh synthetic account using existing registration data and a unique email, then log out.
- **Test Data Reference:** Generated account email and valid password from `test-data/registration.data.json`; a distinct wrong password from `test-data/login.data.json`.
- **Execution:** Parallel-safe; account setup is isolated to this test.
- **Execution Steps:**
  1. Create the synthetic account through the existing Registration page flow and log out.
  2. Open `/login`.
  3. Enter the registered email and the wrong password, then submit Log in.
  4. Verify the user remains unauthenticated and observe the resulting error feedback.
- **Expected Results:**
  - Authentication is rejected; the login form remains available and error feedback is shown.
  - Verified exact page-level summary/detail: `Login was unsuccessful. Please correct the errors and try again.` and `The credentials provided are incorrect`.

### Login with an unregistered email address

- **Test Case ID:** TC-LOG-004
- **Objective:** Verify that syntactically valid credentials for an unregistered email do not authenticate a user.
- **Preconditions:** The Login page is available. The generated unique email has not been registered.
- **Test Data Reference:** Generate a unique, syntactically valid email at runtime using the configured synthetic test-data domain, plus a non-empty password from `test-data/login.data.json`.
- **Execution:** Parallel-safe; use a fresh unique email for every run.
- **Execution Steps:**
  1. Open `/login`.
  2. Enter the generated unregistered email and the test password.
  3. Submit Log in.
  4. Verify the user remains unauthenticated and observe the resulting error feedback.
- **Expected Results:**
  - Authentication is rejected; the login form remains available and error feedback is shown.
  - Verified exact page-level summary/detail: `Login was unsuccessful. Please correct the errors and try again.` and `No customer account found`.

## Test-data specification

Add `test-data/login.data.json` with non-secret values for:

- A malformed email input.
- A wrong password that differs from the synthetic account's valid password.
- A non-secret email domain for runtime generation of unique unregistered addresses.

Reuse `test-data/registration.data.json` to create valid synthetic accounts for TC-LOG-001 and TC-LOG-003. Keep generated email addresses unique per test and do not hardcode any registered-user credentials.

## Recommended implementation components

- Add a `LoginPage` in `src/framework/pages/` extending `BasePage`, with navigation and login actions only.
- Add Login locator definitions to `src/framework/helpers/locator.value.ts` using the existing `LocatorFactory` conventions. Before defining them, inspect the current Playwright accessibility snapshot and use verified accessible names/roles; static HTML inspection is not a substitute.
- Extend `src/framework/fixtures/custom.fixture.ts` only as needed to expose `LoginPage`; reuse the existing `registrationPage` for account setup without changing its behavior.
- Add the four tagged cases in `src/test-cases/login.spec.ts`; keep assertions in the test file and use retrying Playwright assertions.
- Add the non-secret login input data described above in `test-data/login.data.json`.
- Preserve Chrome and Firefox execution and the configured structured reporting/artifact locations.

## Requirement-to-test-case traceability

| Requirement                                                                      | Test Case                                                        |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Successful login with valid registered credentials                               | TC-LOG-001                                                       |
| Login with an invalid email address                                              | TC-LOG-002                                                       |
| Login with an incorrect password                                                 | TC-LOG-003                                                       |
| Login with an unregistered email address                                         | TC-LOG-004                                                       |
| Independently executable cases, isolated test data, and no hardcoded credentials | TC-LOG-001–TC-LOG-004                                            |
| Reuse framework architecture and avoid Registration changes                      | TC-LOG-001, TC-LOG-003 setup; recommended components             |
| Avoid arbitrary waits and brittle locators                                       | All cases; verified accessible locators and web-first assertions |
