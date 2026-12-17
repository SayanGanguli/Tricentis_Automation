# Copilot Instructions

- Use the four repository agents in `.github/agents/`: Planner, Generator,
  Implementor, and Healer. The framework generates execution reports directly.
- Before creating tests, page objects, or locators, inspect the target
  application's current accessibility snapshot with the available Playwright
  browser tools. Do not guess locators or application behavior.
- After changing tests or page objects, run the configured Playwright Test
  suite using the repository test command and inspect its execution report and
  logs. When available, use the VS Code test runner as an additional execution
  interface; do not claim a run succeeded without its actual result.
- Follow `AGENTS.md`, the approved scenario plan, and current project
  conventions. Keep scenarios in `src/test-cases/`, page objects (extending
  `BasePage`) in `src/framework/pages/`, fixture wiring in
  `src/framework/fixtures/custom.fixture.ts`, and test data in `test-data/`.
- Use strict TypeScript and ESM `.js` import suffixes. Prefer accessible
  role/label/test-ID/placeholder locators. Keep assertions in tests, use
  auto-retrying Playwright assertions, and avoid fixed waits.
- Use synthetic unique data for account creation. Preserve secrets in the
  ignored `.env`; keep documented non-secret defaults in `.env.example`.
- The default and CI execution scope is Chrome and Firefox only. Generated logs, reports,
  screenshots, traces, and test artifacts belong under `test-result/`.
