import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { configureApp } from 'src/app.setup';

export const ADMIN_KEY = 'e2e-admin-key';

/** Starts the whole app with the same configuration as production. */
export async function createApp(): Promise<NestExpressApplication> {
  process.env.INGESTION_CRON = ''; // the tests never call the BCN
  process.env.ADMIN_API_KEY = ADMIN_KEY;
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return app;
}
