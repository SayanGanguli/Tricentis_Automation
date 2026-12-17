# Successful New-User Registration Test Plan

## Scenario

- **Scenario ID:** SCN-REG-001
- **Test Case ID:** TC-REG-001
- **Scenario name:** Successful creation of a new user
- **Objective:** Register a new user with valid registration data and verify
  the application's successful-registration state.
- **Application URL:** `https://demowebshop.tricentis.com/register`
- **Browser:** Chrome (Chromium) and Firefox
- **Observed form:** The live accessibility snapshot exposes radio options
  Male/Female, labeled First name, Last name, Email, Password, Confirm
  password fields, and a Register button.

## Preconditions and test data

- The registration page is available and the email address is not already
  registered.
- Read the name and password values from
  `test-data/registration.data.json`; generate a unique synthetic email for
  every test execution.
- Do not use real customer data or shared account credentials.

## Test steps

1. Open the registration page.
2. Fill the fields with valid data and select the gender value in the data
   file.
3. Submit the registration form.
4. Verify the success heading and authenticated Log out link.
5. Capture a success screenshot and attach it to the execution result.

## Expected result

The application displays `Your registration completed` and a `Log out` link.
The previously recorded Chrome execution of TC-REG-001 verified the successful registration
result.

## Execution

- Run in both the Chrome and Firefox projects.
- This scenario creates a persistent synthetic demo account. Each run must use
  a unique generated email.
