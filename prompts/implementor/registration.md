# Registration Implementation Prompt

- **Scenario ID:** SCN-REG-001 — Customer registration.
- **Source plan:** `src/test-plans/registration-test-plan.md`.
- **Integrated artifacts:** `src/test-cases/registration.spec.ts`, `src/framework/pages/registration.page.ts`, and `test-data/registration.data.json`.
- **Authorized scope:** Integrate the registration cases and required page-object locator values using the existing fixture, `BasePage`, and `LocatorFactory`; keep test inputs in the registration JSON dataset.
- **Constraints:** Preserve the test plan's declared expected results and unverified behavior boundaries. Use a unique synthetic email for each account-creating execution. Do not change unrelated framework components or infer unverified application behavior.
