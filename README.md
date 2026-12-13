<div align="center">

# Tricentis Demo Web Shop

### Playwright Automation Framework

**Reliable, traceable Chrome UI automation built with TypeScript and Playwright.**

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-Chrome_only-2EAD33?logo=playwright&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)

</div>

---

## At a glance

|                        |                                                               |
| ---------------------- | ------------------------------------------------------------- |
| **Application**        | [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/) |
| **Automation**         | Playwright Test · TypeScript · Page Object Model              |
| **Browser**            | Chrome (Playwright Chromium)                                  |
| **Current coverage**   | `SCN-REG-001` · Successful creation of a new user             |
| **Execution evidence** | `test-result/`                                                |

This repository keeps the test scope intentionally focused: one approved
registration scenario with isolated synthetic test data, accessible locators,
and structured execution evidence.

## Framework map

```text
.
├── .github/
│   ├── agents/                 Planner · Generator · Implementor · Healer
│   └── workflows/              Chrome CI workflow
├── prompts/                    Scenario-specific agent instructions
├── src/
│   ├── framework/
│   │   ├── base/               Shared BasePage
│   │   ├── fixtures/           Typed Playwright fixtures
│   │   ├── helpers/            Locator strategies
│   │   ├── pages/              Registration page object
│   │   └── util/               Structured logger and run reporter
│   ├── test-cases/             Test definitions and assertions
│   └── test-plans/             Approved scenario plan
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

**Workflow:** Planner → Generator → Implementor → Chrome test execution →
Healer (if needed) → Revalidation. Execution summaries and reports are
produced by the framework.

## Get started

### Requirements

- Node.js 22 or later
- npm
- Chrome browser binaries for Playwright

### Install

```powershell
npm ci
npx playwright install chromium
Copy-Item .env.example .env
```

`.env` is local and Git-ignored. The checked-in `.env.example` contains only
non-secret defaults. Never add credentials or private account data to source,
test data, reports, or the example file.

## Configure

| Variable    | Default                             | Purpose                                                           |
| ----------- | ----------------------------------- | ----------------------------------------------------------------- |
| `BASE_URL`  | `https://demowebshop.tricentis.com` | Application base URL                                              |
| `HEADLESS`  | `false`                             | Open a visible maximized Chrome window for local runs             |
| `RETRIES`   | `1`                                 | Local retry count                                                 |
| `WORKERS`   | `3`                                 | Local parallel worker count                                       |
| `LOG_LEVEL` | `info`                              | Minimum structured log level: `debug`, `info`, `warn`, or `error` |

Local runs open a visible maximized Chrome window. CI always runs headless.
The configured Playwright project is Chrome only.

## Page Object Model and test data

- Every page object extends [`BasePage`](src/framework/base/base.page.ts).
- [`RegistrationPage`](src/framework/pages/registration.page.ts) owns the
  verified registration locators and user actions.
- [`custom.fixture.ts`](src/framework/fixtures/custom.fixture.ts) provides the
  page object to tests.
- [`registration.spec.ts`](src/test-cases/registration.spec.ts) contains
  scenario assertions; assertions stay out of page objects.
- [`registration.data.json`](test-data/registration.data.json) stores
  non-secret registration inputs. A unique synthetic email is generated for
  each run.

The approved test is **SCN-REG-001 / TC-REG-001**. It verifies successful
creation of a new user; no other scenarios are currently included.

## Run and validate

Run commands from the repository root:

| Command                            | Action                                      |
| ---------------------------------- | ------------------------------------------- |
| `npm test`                         | Run the Chrome suite maximized              |
| `npm run test:registration`        | Run tests tagged `@registration`            |
| `npm run test:tag -- @SCN-REG-001` | Run tests matching a tag                    |
| `npm run test:headed`              | Run Chrome with a visible maximized browser |
| `npm run lint`                     | Run ESLint                                  |
| `npm run typecheck`                | Run the strict TypeScript check             |
| `npm run format:check`             | Check Prettier formatting                   |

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

Install the browser binaries with `npx playwright install chromium`.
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

**One browser · One approved scenario · Reproducible evidence**

</div>
