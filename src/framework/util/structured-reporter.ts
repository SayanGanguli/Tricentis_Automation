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
  location?: { file: string; line: number; column: number };
}

interface AttachmentReference {
  name: string;
  path: string;
  contentType: string;
}

interface AttemptRecord {
  retry: number;
  status: TestStatus;
  durationMs: number;
  errors: ErrorDetail[];
  attachments: AttachmentReference[];
}

interface TestRecord {
  testId: string;
  scenarioId: string;
  testCaseId: string;
  title: string;
  project: string;
  finalStatus: TestStatus;
  finalAttempt: number;
  durationMs: number;
  attempts: AttemptRecord[];
  originalFailure: ErrorDetail | null;
  originalFailurePreserved: boolean;
}

function statusOf(status: TestResult['status']): TestStatus {
  if (status === 'passed') return 'passed';
  if (status === 'skipped') return 'skipped';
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
    this.logger.info('Playwright run started', { totalTests: suite.allTests().length });
  }

  onTestBegin(test: TestCase, result: TestResult): void {
    this.logger.debug('Test attempt started', {
      testId: test.id,
      retry: result.retry,
      title: test.title,
      scenarioId: tagValue(test.tags, '@SCN-'),
      testCaseId: tagValue(test.tags, '@TC-'),
      project: test.parent.project()?.name ?? 'unknown',
    });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const project = test.parent.project()?.name ?? 'unknown';
    const key = `${project}:${test.id}`;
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
    const attempt: AttemptRecord = {
      retry: result.retry,
      status,
      durationMs: result.duration,
      errors,
      attachments,
    };
    const scenarioId = tagValue(test.tags, '@SCN-');
    const testCaseId = tagValue(test.tags, '@TC-');
    const existing = this.records.get(key);
    const originalFailure =
      existing?.originalFailure ?? (status === 'failed' ? (errors[0] ?? null) : null);
    const record: TestRecord = existing
      ? {
          ...existing,
          finalStatus: status,
          finalAttempt: result.retry,
          durationMs: result.duration,
          attempts: [...existing.attempts, attempt],
          originalFailure,
          originalFailurePreserved: originalFailure !== null,
        }
      : {
          testId: test.id,
          scenarioId,
          testCaseId,
          title: test.title,
          project,
          finalStatus: status,
          finalAttempt: result.retry,
          durationMs: result.duration,
          attempts: [attempt],
          originalFailure,
          originalFailurePreserved: originalFailure !== null,
        };
    this.records.set(key, record);

    const details = {
      testId: test.id,
      retry: result.retry,
      scenarioId,
      testCaseId,
      project,
      status,
      durationMs: result.duration,
      attachments,
    };
    if (status === 'failed') this.logger.error('Test attempt failed', { ...details, errors });
    else if (status === 'skipped') this.logger.warn('Test attempt skipped', details);
    else this.logger.info('Test attempt passed', details);
  }

  onEnd(result: FullResult): void {
    mkdirSync(this.outputDirectory, { recursive: true });
    const tests = [...this.records.values()];
    const scenarioIds = [...new Set(tests.map((test) => test.scenarioId))];
    const scenarios = scenarioIds.map((scenarioId) => {
      const scenarioTests = tests.filter((test) => test.scenarioId === scenarioId);
      const status: TestStatus = scenarioTests.some((test) => test.finalStatus === 'failed')
        ? 'failed'
        : scenarioTests.some((test) => test.finalStatus === 'passed')
          ? 'passed'
          : 'skipped';
      return {
        scenarioId,
        status,
        tests: scenarioTests.map((test) => ({
          testCaseId: test.testCaseId,
          title: test.title,
          project: test.project,
          finalStatus: test.finalStatus,
          durationMs: test.durationMs,
          attempts: test.attempts.length,
          originalFailurePreserved: test.originalFailurePreserved,
        })),
      };
    });
    const counts = {
      totalScenarios: scenarios.length,
      passed: scenarios.filter((scenario) => scenario.status === 'passed').length,
      failed: scenarios.filter((scenario) => scenario.status === 'failed').length,
      skipped: scenarios.filter((scenario) => scenario.status === 'skipped').length,
      totalTests: tests.length,
      durationMs: result.duration,
    };
    const report = {
      runId: result.startTime.toISOString(),
      startedAt: result.startTime.toISOString(),
      durationMs: result.duration,
      status: result.status,
      counts,
      scenarios,
      tests,
      failedTests: tests
        .filter((test) => test.finalStatus === 'failed')
        .map((test) => ({
          testCaseId: test.testCaseId,
          scenarioId: test.scenarioId,
          title: test.title,
          project: test.project,
          originalFailure: test.originalFailure,
          attempts: test.attempts,
        })),
    };
    writeFileSync(
      resolve(this.outputDirectory, 'report.json'),
      `${JSON.stringify(report, null, 2)}\n`,
      'utf8',
    );
    const lines = [
      '# Playwright Execution Summary',
      '',
      `- **Run status:** ${result.status}`,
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
      'Full attempt history and artifact references: `report.json`.',
      '',
    ];
    writeFileSync(resolve(this.outputDirectory, 'summary.md'), lines.join('\n'), 'utf8');
    if (counts.failed) {
      this.logger.error('Playwright run completed with failures', {
        status: result.status,
        ...counts,
      });
    } else {
      this.logger.info('Playwright run completed', { status: result.status, ...counts });
    }
  }
}
