# Login – Planner Prompt

Act as an experienced QA Test Planner.

## Application

[https://demowebshop.tricentis.com/](https://demowebshop.tricentis.com/)

## Objective

Explore the Login functionality and create a comprehensive test plan.

## Instructions

1. Navigate to the Login page.
2. Explore all available fields, buttons, links, and validations.
3. Understand the login workflow and actual application behavior.
4. Identify relevant positive, negative, and boundary scenarios.
5. Include scenarios such as successful login, invalid credentials, empty fields, and input validations.
6. Document actual error messages and expected behavior.
7. Avoid duplicate scenarios and do not assume application behavior.

## Output

Generate the test plan at:

`src/test-plans/login-test-plan.md`

Include:

- Feature overview
- Preconditions
- Positive scenarios
- Negative scenarios
- Boundary/validation scenarios
- Test data
- Execution steps and expected results for each scenario

## Rules

- Assign a unique ID to every test scenario.
- Keep scenarios independent and suitable for automation.
- Do not generate automation code or execute tests.
- Focus exclusively on Login functionality.
- Document any functionality that could not be explored.
