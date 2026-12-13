import { ConsoleLogger, LogLevel } from '@nestjs/common';
import { relative } from 'node:path';

const LEVEL_LABELS: Record<LogLevel, string> = {
  fatal: 'FATAL',
  error: 'ERROR',
  warn: 'WARN',
  log: 'INFO',
  debug: 'DEBUG',
  verbose: 'DEBUG',
};

const FRAME = /(?:\(|at (?:async )?)((?:\/|[A-Z]:\\)[^)]+):(\d+):\d+\)?$/;
const IGNORED_FRAMES =
  /node_modules|generated\/prisma|commons\/logger\/app-logger/;

/** First frame of the stack that belongs to this app, as `src/file.ts:line`. */
export function findLocation(stack?: string): string | undefined {
  for (const line of stack?.split('\n').slice(1) ?? []) {
    const [, file, row] = FRAME.exec(line) ?? [];
    if (file && !IGNORED_FRAMES.test(file.replaceAll('\\', '/'))) {
      return `${relative(process.cwd(), file)}:${row}`;
    }
  }
}

function formatDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()];
  return `${day.map(pad).join('-')} ${time.map(pad).join(':')}`;
}

/**
 * Format: `2026-01-31 14:05:09 [ERROR] [src/modules/x/x.service.ts:42] message`
 * A log that receives an error stack (as `stack` or as `context`) shows where
 * the error was thrown. Any other log shows who wrote it.
 * shortcut: reads a stack trace per log, sample or drop the location if logging
 * shows up in a production profile.
 */
export class AppLogger extends ConsoleLogger {
  protected printMessages(
    messages: unknown[],
    context = '',
    logLevel: LogLevel = 'log',
    writeStreamType?: 'stdout' | 'stderr',
    errorStack?: unknown,
  ): void {
    const location =
      findLocation(typeof errorStack === 'string' ? errorStack : undefined) ??
      findLocation(context) ??
      findLocation(new Error().stack) ??
      context;

    for (const message of messages) {
      const text = String(this.stringifyMessage(message, logLevel));
      const line = `${formatDate(new Date())} [${LEVEL_LABELS[logLevel]}] [${location}] `;
      process[writeStreamType ?? 'stdout'].write(
        `${this.colorize(line, logLevel)}${text}\n`,
      );
    }
  }
}
