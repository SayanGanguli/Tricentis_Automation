<div align="center">

# Tricentis Demo Web Shop

### Playwright Automation Framework

**Reliable, traceable Chrome and Firefox UI automation built with TypeScript and Playwright.**

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-Chrome%20%7C%20Firefox-2EAD33?logo=playwright&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)

</div>

---

## At a glance

|                        |                                                               |
| ---------------------- | ------------------------------------------------------------- |
| **Application**        | [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/) |
| **Automation**         | Playwright Test · TypeScript · Page Object Model              |
| **Browser**            | Chrome (Playwright Chromium) and Firefox                      |
| **Coverage**           | Four login scenarios and one positive registration scenario   |
| **Execution evidence** | `test-result/`                                                |

This repository keeps the test scope intentionally focused: one approved
registration scenario with isolated synthetic test data, accessible locators,
and structured execution evidence.

## Framework map

```text
.
├── .github/
│   ├── agents/                 Planner · Generator · Implementor · Healer
│   └── workflows/              Chrome and Firefox CI workflow
├── prompts/                    Scenario-specific agent instructions
├── src/
│   ├── framework/
│   │   ├── base/               Shared BasePage
│   │   ├── fixtures/           Typed Playwright fixtures
│   │   ├── helpers/            Locator strategies
│   │   ├── pages/              Login and Registration page objects
│   │   └── util/               Structured logger and run reporter
│   ├── test-cases/             Test definitions and assertions
│   └── test-plans/             Approved login and registration plans
├── test-data/                  External JSON test data
└── test-result/                Generated reports, logs, screenshots, artifacts
```

### Agent workflow

| Agent           | Responsibility                                                            |
| --------------- | ------------------------------------------------------------------------- |
| **Planner**     | Verify application behavior and maintain the approved scenario plan.      |
| **Generator**   | Generate tests and external data from the approved plan.                  |
| **Implementor** | Integrate the POM, fixtures, tests, logging, and reporting.               |
| **Healer**      | Investigate preserved failures and make authorized, evidence-based fixes. |

**Workflow:** Planner → Generator → Implementor → Chrome/Firefox test execution →
Healer (if needed) → Revalidation. Execution summaries and reports are
produced by the framework.

## Get started

### Requirements

- Node.js 22 or later
- npm
- Chrome/Chromium and Firefox browser binaries for Playwright

### Install

```powershell
npm ci
npx playwright install chromium firefox
Copy-Item .env.example .env
```

`.env` is local and Git-ignored. The checked-in `.env.example` contains only
non-secret defaults. Never add credentials or private account data to source,
test data, reports, or the example file.

## Configure

| Variable    | Default                             | Purpose                                                           |
| ----------- | ----------------------------------- | ----------------------------------------------------------------- |
| `BASE_URL`  | `https://demowebshop.tricentis.com` | Application base URL                                              |
| `HEADLESS`  | `false`                             | Run headed browsers locally; Chrome is maximized where supported  |
| `RETRIES`   | `1`                                 | Local retry count                                                 |
| `WORKERS`   | `3`                                 | Local parallel worker count                                       |
| `LOG_LEVEL` | `info`                              | Minimum structured log level: `debug`, `info`, `warn`, or `error` |

Local runs can open visible browsers. CI always runs headless. The configured
projects are `Chrome` and `Firefox`; Chrome uses Playwright's Chromium engine,
not a separately branded Google Chrome binary.

## Page Object Model and test data

- Every page object extends [`BasePage`](src/framework/base/base.page.ts).
- [`LoginPage`](src/framework/pages/login.page.ts) owns login navigation,
  verified login locators, login submission, and unique unregistered-email
  data generation.
- [`RegistrationPage`](src/framework/pages/registration.page.ts) owns the
  verified registration locators and user actions.
- [`custom.fixture.ts`](src/framework/fixtures/custom.fixture.ts) provides the
  `loginPage` and `registrationPage` fixtures to tests.
- [`login.spec.ts`](src/test-cases/login.spec.ts) contains four login test
  assertions; assertions stay out of page objects.
- [`registration.spec.ts`](src/test-cases/registration.spec.ts) contains the
  positive registration assertion.
- [`login.data.json`](test-data/login.data.json) stores non-secret login
  validation inputs and the synthetic-email domain.
- [`registration.data.json`](test-data/registration.data.json) stores
  non-secret registration inputs. A unique synthetic email is generated for
  each run.

Approved coverage is documented in:

- [`login-test-plan.md`](src/test-plans/login-test-plan.md): **SCN-LOG-001**,
  with **TC-LOG-001** through **TC-LOG-004**.
- [`registration-test-plan.md`](src/test-plans/registration-test-plan.md):
  **SCN-REG-001 / TC-REG-001**, covering successful creation of a new user.

The five existing test cases execute in both Chrome and Firefox:

| Test Case  | Coverage                                           |
| ---------- | -------------------------------------------------- |
| TC-LOG-001 | Successful login with valid registered credentials |
| TC-LOG-002 | Malformed email address                            |
| TC-LOG-003 | Incorrect password for a registered account        |
| TC-LOG-004 | Syntactically valid, unregistered email address    |
| TC-REG-001 | Successful creation of a new user                  |

## Run and validate

Run commands from the repository root:

| Command                            | Action                                  |
| ---------------------------------- | --------------------------------------- |
| `npm test`                         | Run both Chrome and Firefox projects    |
| `npm run test:login`               | Run login tests in both projects        |
| `npm run test:registration`        | Run registration tests in both projects |
| `npm run test:registration:chrome` | Run registration tests in Chrome only   |
| `npm run test:chrome`              | Run only the Chrome project             |
| `npm run test:firefox`             | Run only the Firefox project            |
| `npm run test:tag -- @SCN-REG-001` | Run tests matching a tag                |
| `npm run lint`                     | Run ESLint                              |
| `npm run typecheck`                | Run the strict TypeScript check         |
| `npm run format:check`             | Check Prettier formatting               |

## Logs, reports, and screenshots

All generated output is consolidated under **`test-result/`**:

| Path                             | Contents                                                                |
| -------------------------------- | ----------------------------------------------------------------------- |
| `test-result/report.json`        | Scenario totals/status, test durations, errors, and artifact references |
| `test-result/summary.md`         | Human-readable run and scenario summary                                 |
| `test-result/logs/execution.log` | Timestamped newline-delimited JSON logs                                 |
| `test-result/html/`              | Playwright HTML report                                                  |
| `test-result/artifacts/`         | Playwright failure screenshots, traces, and videos                      |
| `test-result/screenshots/`       | Unique screenshots captured after successful assertions                 |

The logger in `src/framework/util/` supports `debug`, `info`, `warn`, and `error`; set `LOG_LEVEL` to
control its threshold. Failed-test details and screenshot references are kept
in the JSON report. Skipped and failed outcomes are reported as such, never
converted into passes.

## Troubleshooting

<details>
<summary><strong>Playwright cannot find Chrome</strong></summary>

Install the browser binaries with `npx playwright install chromium firefox`.
</details>

<details>
<summary><strong>The registration attempt reports an existing email</strong></summary>

Each execution generates a new synthetic email address. Check the configured
`BASE_URL` if the problem persists.
</details>

<details>
<summary><strong>A test fails</strong></summary>

Start with `test-result/report.json` and `test-result/logs/execution.log`, then
review the related HTML report and artifacts. Validate the live accessible
snapshot before changing a locator.
</details>

<details>
<summary><strong>The application URL needs to change</strong></summary>

Set `BASE_URL` in the ignored local `.env`. Do not commit environment secrets.
</details>

---

<div align="center">

**Chrome + Firefox · Approved coverage · Reproducible evidence**

</div>
