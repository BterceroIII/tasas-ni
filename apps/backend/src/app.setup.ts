import { RequestMethod, ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { AllExceptionsFilter } from './commons/filters/all-exception.filter';

/** Headers only accept ASCII text. */
const NOTICE_HEADERS = {
  'X-Data-Source': 'Banco Central de Nicaragua (BCN)',
  'X-Disclaimer': 'Servicio independiente y no oficial, sin afiliacion al BCN',
};

/** HTTP configuration shared by main.ts and the e2e tests. */
export function configureApp(app: NestExpressApplication): void {
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));
  app.use(helmet());
  // Public read-only API: any origin can read it, without credentials.
  app.enableCors({
    methods: 'GET,HEAD',
    exposedHeaders: Object.keys(NOTICE_HEADERS),
  });
  // Every answer, also CSV files and errors, names the source and the notice.
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.set(NOTICE_HEADERS);
    next();
  });

  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: '', method: RequestMethod.GET }],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
}
