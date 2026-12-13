import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from 'src/generated/prisma/client';

// Database errors caused by the request. Any other database error is a 500.
const PRISMA_CLIENT_ERRORS: Record<
  string,
  { status: HttpStatus; message: string }
> = {
  P2025: { status: HttpStatus.NOT_FOUND, message: 'Not found' },
  P2002: {
    status: HttpStatus.CONFLICT,
    message: 'Unique constraint violation',
  },
  P2003: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Foreign key constraint violation',
  },
};

const DATABASE_UNREACHABLE = /^(P1001|P1002|P1017|ECONNREFUSED|ENOTFOUND)$/;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger();

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const { status, message, error } = this.toResponse(exception);

    const detail = `${status} ${[message].flat().join(', ')}`;
    this.logException(
      exception,
      status,
      `${request.method} ${request.url} - ${detail}`,
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
      ...(error ? { error } : {}),
    });
  }

  private toResponse(exception: unknown): {
    status: number;
    message: string | string[];
    error?: string;
  } {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') return { status, message: body };

      const { message, error } = body as {
        message?: string | string[];
        error?: string;
      };
      return { status, message: message ?? exception.message, error };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const known = PRISMA_CLIENT_ERRORS[exception.code];
      if (known) return known;
    }

    // The real cause goes to the log only: it can expose internal details.
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    };
  }

  private logException(exception: unknown, status: number, summary: string) {
    const error =
      exception instanceof Error ? exception : new Error(String(exception));
    const code = String((error as { code?: unknown }).code);

    if (DATABASE_UNREACHABLE.test(code)) {
      this.logger.fatal(
        `${summary}: database unreachable (${code})`,
        error.stack,
      );
    } else if (status >= 500) {
      this.logger.error(`${summary}\n${error.stack}`, error.stack);
    } else {
      this.logger.warn(summary, error.stack);
    }
  }
}
