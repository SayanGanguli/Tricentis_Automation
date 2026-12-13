# Registration Generation Prompt

- **Scenario ID:** SCN-REG-001 — Successful new-user registration.
- **Approved plan:** `src/test-plans/registration-test-plan.md`.
- Generate only the approved positive registration test using
  `RegistrationPage`, the custom fixture, and `test-data/registration.data.json`.
- Use a unique synthetic email for every run and do not add unapproved cases.
- Preserve the plan's observed expected result and tags `@registration`,
  `@SCN-REG-001`, and `@TC-REG-001`.
