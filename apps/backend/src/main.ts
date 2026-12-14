import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { configureApp } from './app.setup';
import { ADMIN_KEY_HEADER } from './commons/guards/admin-key.guard';
import { AppLogger } from './commons/logger/app-logger';

type SwaggerOperation = { get: (key: string) => string };

const logger = new Logger('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new AppLogger({ colors: process.stdout.isTTY ?? false }),
    abortOnError: false,
  });
  app.enableShutdownHooks();
  configureApp(app);

  const config = new DocumentBuilder()
    .setTitle('Tasas NI API')
    .setDescription(
      'Servicio independiente y no oficial. No está afiliado al Banco Central de ' +
        'Nicaragua (BCN), que es la fuente de los datos. Los valores son ' +
        'informativos: verificarlos con la fuente oficial antes de usarlos. ' +
        'Cada respuesta lleva las cabeceras X-Data-Source y X-Disclaimer.',
    )
    .setVersion('1.0')
    .addTag('API')
    .addApiKey(
      { type: 'apiKey', in: 'header', name: ADMIN_KEY_HEADER },
      ADMIN_KEY_HEADER,
    )
    .build();
  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) =>
      `${controllerKey.replace('Controller', '')}_${methodKey}`,
  });
  SwaggerModule.setup('api/v1/docs', app, document, {
    yamlDocumentUrl: '/api/v1/swagger.yaml',
    swaggerOptions: {
      operationsSorter: (a: SwaggerOperation, b: SwaggerOperation) => {
        const rank: Record<string, number> = {
          get: 1,
          post: 2,
          put: 3,
          patch: 4,
          delete: 5,
        };
        const rankA = rank[a.get('method')] ?? 99;
        const rankB = rank[b.get('method')] ?? 99;
        return rankA - rankB || a.get('path').localeCompare(b.get('path'));
      },
      tagsSorter: 'alpha',
    },
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`Swagger UI available at http://localhost:${port}/api/v1/docs`);
}

bootstrap().catch((error: Error) => {
  logger.fatal(`The app could not start: ${error.stack}`);
  process.exit(1);
});
