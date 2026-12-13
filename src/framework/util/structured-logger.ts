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
    throw new Error(`Invalid LOG_LEVEL "${value}". Expected: ${logLevels.join(', ')}.`);
  }
  return value as LogLevel;
}

export class StructuredLogger {
  private readonly filePath: string;
  private readonly threshold: number;

  constructor(
    directory = resolve(process.cwd(), 'test-result', 'logs'),
    level = configuredLevel(),
  ) {
    mkdirSync(directory, { recursive: true });
    this.filePath = resolve(directory, 'execution.log');
    this.threshold = priorities[level];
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

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...context,
    };
    appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, 'utf8');
  }
}
