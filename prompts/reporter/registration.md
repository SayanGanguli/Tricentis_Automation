# Registration Reporting Prompt

- **Scenario ID:** SCN-REG-001 — Customer registration.
- **Report objective:** Analyze the existing Playwright execution for registration and provide traceable status, duration, browser, failure, retry, and artifact details.
- **Execution evidence:** `test-results/results.json`, `test-results/.last-run.json`, and `playwright-report/index.html`; reporting outputs are saved alongside the existing HTML report.
- **Scenario constraints:** Do not rerun or modify tests. Treat the results JSON as the source of truth; do not infer missing failures, screenshots, traces, or videos. The execution is Chromium-only. The recorded execution predates later registration-page/spec refactoring; do not present it as validation of the current source. Report missing or inconsistent test tags separately.
