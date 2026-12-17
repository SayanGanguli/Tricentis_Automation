# Login Implementation Prompt

- **Scenario ID:** SCN-LOG-001 — Login functionality.
- **Source plan:** `src/test-plans/login-test-plan.md`.
- **Generator artifact:** `prompts/generator/login.md`.
- **Authorized scope:** Integrate the four Login cases in `src/test-cases/login.spec.ts`, the `LoginPage`, locator definitions, fixture wiring, and `test-data/login.data.json`. Preserve Registration behavior.
- **Test ID mapping:** LOGIN-001 through LOGIN-004 correspond to approved test case IDs TC-LOG-001 through TC-LOG-004; retain both tags for traceability.
- **Constraints:** Reuse `BasePage`, `LocatorFactory`, `RegistrationPage`, and existing registration data for isolated synthetic account setup. Keep assertions in tests, use observed Login labels/messages, and avoid fixed waits. Preserve Chrome and Firefox execution and the existing structured reporter.
- **Successful evidence:** After all positive-login assertions pass, save a unique screenshot under `test-result/screenshots/` using scenario ID, test case ID, browser, and run suffix, then attach it to the Playwright result.
