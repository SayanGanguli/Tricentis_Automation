# Registration Test Plan

## Scenario

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Customer registration
- **Objective:** Characterize and validate the registration form, its declared required-field and format rules, password constraints, gender choices, duplicate-email behavior, and successful registration flow.
- **Application URL:** https://demowebshop.tricentis.com/register
- **Application state inspected:** The registration page HTML was fetched on 2026-12-13. The live form was not interacted with because Playwright MCP tools were unavailable in this session.
- **Verification boundary:** Form controls and client-side validation attributes below are verified in the fetched markup. Rendered validation, server responses, account creation, and the post-registration destination are **Not Verified** and must be confirmed against the live UI before finalizing their expected results.

## Observed Form and Declared Rules

- **Gender:** Radio options `Male` and `Female`; neither is marked required in the fetched markup.
- **First name:** Required; declared message: `First name is required.`
- **Last name:** Required; declared message: `Last name is required.`
- **Email:** Required; declared messages: `Email is required.` and `Wrong email`.
- **Password:** Required; declared length range is 6–999 characters; declared messages: `Password is required.` and `The password should have at least 6 characters.`
- **Confirm password:** Required and declared to equal Password; declared messages: `Password is required.` and `The password and confirmation password do not match.`
- **Submission control:** `Register`.
- No other registration inputs were present in the fetched form markup.

## Test Data and Isolation

- **Test Data Reference:** `test-data/registration.data.json` — proposed for the Generator to create; this file does not exist yet.
- Keep valid first/last names and unique email addresses in external data. Use controlled synthetic addresses and do not use real customer information.
- Keep email-format cases, password lengths, matching/mismatching password pairs, and gender choices in named data groups; do not hardcode their values in test specifications.
- Generate a unique email for every case expected to create an account. Parallel account-creating cases must not share email addresses.
- The duplicate-email case depends on an account created by setup or a preceding registration and must run **Sequentially** with that setup. Do not rely on an existing public demo account.
- Validation-only cases should use fresh browser contexts and should not depend on other cases.

## Test Cases

### Positive and Characterization Scenarios

#### TC-REG-001 — Complete registration with valid data

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Complete registration
- **Objective:** Submit the form with valid required values, matching passwords, and a unique email; establish the actual successful registration outcome.
- **Preconditions:** Registration page is available; data uses an email not already registered.
- **Test Steps:**
  1. Open the registration page.
  2. Enter valid first name, last name, email, password (6–999 characters), and the same confirmation password.
  3. Optionally select a gender according to the dataset.
  4. Submit using `Register`.
  5. Record the resulting page, visible confirmation/error text, and whether the session is authenticated.
- **Test Data Reference:** `registration.validRegistrations`; use unique email per run.
- **Expected Results:** The markup declares these values acceptable for client-side validation. The actual success message, destination, authentication state, and account persistence are **Not Verified** and must be captured before asserting a specific result.
- **Execution:** Parallel only with a unique email per test execution.

#### TC-REG-002 — Register with each gender option

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Gender selection
- **Objective:** Exercise the Male and Female radio choices as data-driven variants using otherwise valid registration data.
- **Preconditions:** Registration page is available; each variant has a unique email.
- **Test Steps:**
  1. Open the registration page.
  2. Complete all required fields with valid data and matching passwords.
  3. Select the gender option assigned to the dataset row.
  4. Submit and record the actual result.
- **Test Data Reference:** `registration.genderVariants` (`Male`, `Female`), with unique valid registration data per variant.
- **Expected Results:** Both choices are present in the fetched markup. Successful submission behavior for each choice is **Not Verified**; use the result established by TC-REG-001.
- **Execution:** Parallel with unique email per variant.

#### TC-REG-003 — Submit without selecting gender

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Gender left unselected
- **Objective:** Verify whether gender is optional, as suggested by the absence of a required rule in the fetched markup.
- **Preconditions:** Registration page is available; unique email.
- **Test Steps:**
  1. Complete all required fields with valid data and matching passwords.
  2. Leave both gender options unselected.
  3. Submit and record validation and registration outcome.
- **Test Data Reference:** `registration.genderUnselected`.
- **Expected Results:** Gender has no required validation attribute in the fetched markup. Whether the server accepts registration without a selection is **Not Verified**.
- **Execution:** Parallel with unique email.

#### TC-REG-004 — Password length boundary values

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Password length boundaries
- **Objective:** Verify declared minimum and maximum password lengths with matching confirmation values.
- **Preconditions:** All other required fields are valid; each row uses a unique email if registration succeeds.
- **Test Steps:**
  1. Submit otherwise valid data with a password of 5 characters and matching confirmation; record validation.
  2. Repeat with lengths of 6, 999, and 1000 characters, matching each confirmation to its password.
- **Test Data Reference:** `registration.passwordLengthBoundaries` (5, 6, 999, 1000 characters).
- **Expected Results:** The fetched markup declares a 6–999 character range and a minimum-length message. The 5- and 1000-character variants should be rejected by that declared client-side rule; 6 and 999 are within the declared range. Runtime and server-side behavior are **Not Verified**.
- **Execution:** Independent variants; parallel only with unique emails where account creation occurs.

### Negative and Validation Scenarios

#### TC-REG-005 — Submit all required fields empty

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** All required fields omitted
- **Objective:** Verify the form’s required-field validation when submitted empty.
- **Preconditions:** Registration page is available.
- **Test Steps:**
  1. Leave all fields empty and gender unselected.
  2. Submit using `Register`.
  3. Record every displayed validation message and whether submission reaches a result page.
- **Test Data Reference:** `registration.emptyForm`.
- **Expected Results:** Markup declares required rules for First name, Last name, Email, Password, and Confirm password, with the messages listed under **Observed Form and Declared Rules**. Whether all messages render together and submission is blocked is **Not Verified**.
- **Execution:** Parallel; no account state expected.

#### TC-REG-006 — Omit first name

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** First name required validation
- **Objective:** Isolate the First name required rule.
- **Preconditions:** All other required fields contain valid values and passwords match.
- **Test Steps:** Submit the form with First name empty; record the validation outcome.
- **Test Data Reference:** `registration.missingRequiredField` with `FirstName` as the omitted field.
- **Expected Results:** Declared message: `First name is required.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-007 — Omit last name

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Last name required validation
- **Objective:** Isolate the Last name required rule.
- **Preconditions:** All other required fields contain valid values and passwords match.
- **Test Steps:** Submit the form with Last name empty; record the validation outcome.
- **Test Data Reference:** `registration.missingRequiredField` with `LastName` as the omitted field.
- **Expected Results:** Declared message: `Last name is required.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-008 — Omit email

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Email required validation
- **Objective:** Isolate the Email required rule.
- **Preconditions:** All other required fields contain valid values and passwords match.
- **Test Steps:** Submit the form with Email empty; record the validation outcome.
- **Test Data Reference:** `registration.missingRequiredField` with `Email` as the omitted field.
- **Expected Results:** Declared message: `Email is required.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-009 — Omit password

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Password required validation
- **Objective:** Isolate the Password required rule.
- **Preconditions:** First name, last name, and email are valid; confirmation is populated.
- **Test Steps:** Submit the form with Password empty; record the validation outcome.
- **Test Data Reference:** `registration.missingRequiredField` with `Password` as the omitted field.
- **Expected Results:** Declared message: `Password is required.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-010 — Omit confirmation password

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Confirmation required validation
- **Objective:** Isolate the Confirm password required rule.
- **Preconditions:** Other required fields contain valid values, including Password.
- **Test Steps:** Submit the form with Confirm password empty; record the validation outcome.
- **Test Data Reference:** `registration.missingRequiredField` with `ConfirmPassword` as the omitted field.
- **Expected Results:** The confirmation field declares a required rule with message `Password is required.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-011 — Invalid email formats

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Email format validation
- **Objective:** Verify the declared email-format rule against distinct malformed email data.
- **Preconditions:** Other required fields are valid and passwords match.
- **Test Steps:**
  1. For each malformed-email data row, submit with all other required values valid.
  2. Record whether submission is blocked and the displayed message.
- **Test Data Reference:** `registration.invalidEmails` with distinct malformed email forms; avoid duplicating equivalent malformed values.
- **Expected Results:** Markup declares an email-format message, `Wrong email`. The exact accepted/rejected formats and runtime rendering are **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-012 — Passwords do not match

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Password confirmation mismatch
- **Objective:** Verify the declared equality rule for Password and Confirm password.
- **Preconditions:** All other required values are valid; password is at least 6 characters.
- **Test Steps:** Submit with two different non-empty password values; record the validation outcome.
- **Test Data Reference:** `registration.passwordMismatch`.
- **Expected Results:** Declared message: `The password and confirmation password do not match.` Actual rendering is **Not Verified**.
- **Execution:** Parallel; no account state expected if validation blocks submission.

#### TC-REG-013 — Re-register an existing email

- **Scenario ID:** SCN-REG-001
- **Scenario Name:** Duplicate email registration
- **Objective:** Establish how the application handles an email already used by a registered account.
- **Preconditions:** A known account has been created by controlled setup; credentials and account state are isolated to this run.
- **Test Steps:**
  1. Open the registration page.
  2. Submit otherwise valid registration data using the existing email.
  3. Record the response, visible messages, and whether a second account/session is created.
- **Test Data Reference:** `registration.duplicateEmail`; use the account provisioned for this test only.
- **Expected Results:** Duplicate-email handling and its message are **Not Verified**. Confirm the application’s actual behavior before setting an exact assertion.
- **Execution:** Sequential after account setup; do not run against an uncontrolled shared account.

## Execution and Browser Requirements

- **Browsers:** Playwright configuration defines Chromium, Firefox, and WebKit projects. Validate the scenario in all three configured projects.
- **Parallel execution:** Independent form-validation cases may run in parallel. Cases that create accounts require unique email addresses. Duplicate-email testing is sequential with its account setup.
- **Authentication:** No authentication is required to open the form. Registration cases may change session/account state; use isolated contexts and controlled test data.
- **Destructive/environment considerations:** Registration creates persistent demo-store accounts if successful. Use synthetic data, isolate created accounts, and avoid reusing real email addresses.
- **Unverified behavior requiring live confirmation:** Actual field-level rendering and timing of validation; server-side validation; handling of optional gender; duplicate-email response; successful registration message/page/navigation; authentication after registration; account persistence.
