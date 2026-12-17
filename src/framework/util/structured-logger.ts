import { appendFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const logLevels = ['debug', 'info', 'warn', 'error'] as const;
type LogLevel = (typeof logLevels)[number];

const priorities: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function configuredLevel(): LogLevel {
  const value = (process.env.LOG_LEVEL ?? 'info').toLowerCase();
  if (!logLevels.includes(value as LogLevel)) {
    return 'info';
  }
  return value as LogLevel;
}

const sensitiveKey = /(password|passwd|secret|token|authorization|cookie|api[_-]?key)/i;

function redact(value: unknown, key = ''): unknown {
  if (sensitiveKey.test(key)) return '[REDACTED]';
  if (typeof value === 'string') {
    return value
      .replace(/(password|passwd|secret|token|authorization)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
      .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, '$1[REDACTED]');
  }
  if (Array.isArray(value)) return value.map((item) => redact(item));
  if (typeof value === 'object' && value !== null) {
    const result: Record<string, unknown> = {};
    for (const [childKey, childValue] of Object.entries(value)) {
      result[childKey] = redact(childValue, childKey);
    }
    return result;
  }
  return value;
}

export class StructuredLogger {
  private readonly filePath: string;
  private readonly threshold: number;

  constructor(
    directory = resolve(process.cwd(), 'test-result', 'logs'),
    level = configuredLevel(),
  ) {
    this.filePath = resolve(directory, 'execution.log');
    this.threshold = priorities[level];
    try {
      mkdirSync(directory, { recursive: true });
    } catch {
      // Logging must not fail or alter the test execution.
    }
  }

  debug(message: string, context: Record<string, unknown> = {}): void {
    this.write('debug', message, context);
  }

  info(message: string, context: Record<string, unknown> = {}): void {
    this.write('info', message, context);
  }

  warn(message: string, context: Record<string, unknown> = {}): void {
    this.write('warn', message, context);
  }

  error(message: string, context: Record<string, unknown> = {}): void {
    this.write('error', message, context);
  }

  private write(level: LogLevel, message: string, context: Record<string, unknown>): void {
    if (priorities[level] < this.threshold) {
      return;
    }

    const safeContext = redact(context) as Record<string, unknown>;
    const entry = {
      ...safeContext,
      timestamp: new Date().toISOString(),
      level,
      message: redact(message) as string,
    };
    try {
      appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, 'utf8');
    } catch {
      // Logging must not fail or alter the test execution.
    }
  }
}
