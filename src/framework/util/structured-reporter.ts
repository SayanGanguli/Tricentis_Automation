import { mkdirSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import { StructuredLogger } from './structured-logger.js';

type TestStatus = 'passed' | 'failed' | 'skipped';

interface ErrorDetail {
  message: string;
  stack?: string;
  location?: {
    file: string;
    line: number;
    column: number;
  };
}

interface AttachmentReference {
  name: string;
  path: string;
  contentType: string;
}

interface TestRecord {
  testId: string;
  scenarioId: string;
  testCaseId: string;
  title: string;
  project: string;
  status: TestStatus;
  durationMs: number;
  errors: ErrorDetail[];
  attachments: AttachmentReference[];
}

interface ScenarioSummary {
  scenarioId: string;
  status: TestStatus;
  tests: Array<{
    testCaseId: string;
    title: string;
    project: string;
    status: TestStatus;
    durationMs: number;
    screenshotReferences: string[];
    errorReference: string | null;
  }>;
}

function statusOf(status: TestResult['status']): TestStatus {
  if (status === 'passed') {
    return 'passed';
  }
  if (status === 'skipped') {
    return 'skipped';
  }
  return 'failed';
}

function tagValue(tags: string[], prefix: string): string {
  return tags.find((tag) => tag.startsWith(prefix))?.slice(1) ?? 'UNSPECIFIED';
}

function relativePath(filePath: string): string {
  return relative(process.cwd(), filePath).replace(/\\/g, '/');
}

export default class StructuredExecutionReporter implements Reporter {
  private readonly logger = new StructuredLogger();
  private readonly records = new Map<string, TestRecord>();
  private readonly outputDirectory = resolve(process.cwd(), 'test-result');

  onBegin(_config: FullConfig, suite: Suite): void {
    this.logger.info('Playwright run started', {
      totalTests: suite.allTests().length,
    });
  }

  onTestBegin(test: TestCase): void {
    this.logger.debug('Test started', {
      testId: test.id,
      title: test.title,
      scenarioId: tagValue(test.tags, '@SCN-'),
      testCaseId: tagValue(test.tags, '@TC-'),
    });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const status = statusOf(result.status);
    const errors = result.errors.map((error) => ({
      message: error.message ?? 'Playwright returned an error without a message.',
      ...(error.stack ? { stack: error.stack } : {}),
      ...(error.location ? { location: error.location } : {}),
    }));
    const attachments = result.attachments.flatMap((attachment) =>
      attachment.path
        ? [
            {
              name: attachment.name,
              path: relativePath(attachment.path),
              contentType: attachment.contentType,
            },
          ]
        : [],
    );
    const record: TestRecord = {
      testId: test.id,
      scenarioId: tagValue(test.tags, '@SCN-'),
      testCaseId: tagValue(test.tags, '@TC-'),
      title: test.title,
      project: test.parent.project()?.name ?? 'unknown',
      status,
      durationMs: result.duration,
      errors,
      attachments,
    };

    this.records.set(test.id, record);
    const details = {
      testId: test.id,
      scenarioId: record.scenarioId,
      testCaseId: record.testCaseId,
      status,
      durationMs: record.durationMs,
      attachments,
    };

    if (status === 'failed') {
      this.logger.error('Test failed', { ...details, errors });
    } else if (status === 'skipped') {
      this.logger.warn('Test skipped', details);
    } else {
      this.logger.info('Test passed', details);
    }
  }

  onEnd(result: FullResult): void {
    mkdirSync(this.outputDirectory, { recursive: true });
    const tests = [...this.records.values()];
    const scenarioMap = new Map<string, TestRecord[]>();
    for (const test of tests) {
      const scenarioTests = scenarioMap.get(test.scenarioId) ?? [];
      scenarioTests.push(test);
      scenarioMap.set(test.scenarioId, scenarioTests);
    }

    const scenarios: ScenarioSummary[] = [...scenarioMap.entries()].map(
      ([scenarioId, scenarioTests]) => {
        const status: TestStatus = scenarioTests.some((test) => test.status === 'failed')
          ? 'failed'
          : scenarioTests.some((test) => test.status === 'passed')
            ? 'passed'
            : 'skipped';
        return {
          scenarioId,
          status,
          tests: scenarioTests.map((test) => {
            const reportIndex = tests.indexOf(test);
            return {
              testCaseId: test.testCaseId,
              title: test.title,
              project: test.project,
              status: test.status,
              durationMs: test.durationMs,
              screenshotReferences: test.attachments
                .filter((attachment) => attachment.contentType.startsWith('image/'))
                .map((attachment) => attachment.path),
              errorReference: test.errors.length
                ? `test-result/report.json#/tests/${reportIndex}/errors`
                : null,
            };
          }),
        };
      },
    );
    const counts = {
      totalScenarios: scenarios.length,
      passed: scenarios.filter((scenario) => scenario.status === 'passed').length,
      failed: scenarios.filter((scenario) => scenario.status === 'failed').length,
      skipped: scenarios.filter((scenario) => scenario.status === 'skipped').length,
      totalTests: tests.length,
      durationMs: result.duration,
    };
    const failedTests = tests
      .map((test, index) => ({ test, index }))
      .filter(({ test }) => test.status === 'failed')
      .map(({ test, index }) => ({
        testCaseId: test.testCaseId,
        scenarioId: test.scenarioId,
        title: test.title,
        project: test.project,
        durationMs: test.durationMs,
        errors: test.errors,
        errorReference: `test-result/report.json#/tests/${index}/errors`,
        screenshotReferences: test.attachments
          .filter((attachment) => attachment.contentType.startsWith('image/'))
          .map((attachment) => attachment.path),
        attachments: test.attachments,
      }));
    const report = {
      runId: result.startTime.toISOString(),
      startedAt: result.startTime.toISOString(),
      durationMs: result.duration,
      status: result.status,
      counts,
      scenarios,
      tests,
      failedTests,
    };

    writeFileSync(
      resolve(this.outputDirectory, 'report.json'),
      `${JSON.stringify(report, null, 2)}\n`,
      'utf8',
    );
    this.writeSummary(scenarios, counts, result.status);

    const summary = { status: result.status, ...counts };
    if (failedTests.length) {
      this.logger.error('Playwright run completed with failures', summary);
    } else {
      this.logger.info('Playwright run completed', summary);
    }
  }

  private writeSummary(
    scenarios: Array<Pick<ScenarioSummary, 'scenarioId' | 'status'>>,
    counts: {
      totalScenarios: number;
      passed: number;
      failed: number;
      skipped: number;
      totalTests: number;
      durationMs: number;
    },
    status: FullResult['status'],
  ): void {
    const lines = [
      '# Playwright Execution Summary',
      '',
      `- **Run status:** ${status}`,
      `- **Total scenarios:** ${counts.totalScenarios}`,
      `- **Passed:** ${counts.passed}`,
      `- **Failed:** ${counts.failed}`,
      `- **Skipped:** ${counts.skipped}`,
      `- **Total test cases:** ${counts.totalTests}`,
      `- **Duration:** ${(counts.durationMs / 1000).toFixed(2)} seconds`,
      '',
      '## Scenario status',
      '',
      ...scenarios.map((scenario) => `- ${scenario.scenarioId}: **${scenario.status}**`),
      '',
      'Full failure details and artifact references: `report.json`.',
      '',
    ];
    writeFileSync(resolve(this.outputDirectory, 'summary.md'), lines.join('\n'), 'utf8');
  }
}
