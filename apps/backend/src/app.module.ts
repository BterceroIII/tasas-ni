import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { CommonsModule } from './commons/commons.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { ExchangeRatesModule } from './modules/exchange-rates/exchange-rates.module';
import { IngestionModule } from './modules/ingestion/ingestion.module';
import { SeriesModule } from './modules/series/series.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('THROTTLE_TTL_MS', 60_000),
          limit: configService.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
    }),
    CommonsModule,
    DocumentsModule,
    SeriesModule,
    ExchangeRatesModule,
    IngestionModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
