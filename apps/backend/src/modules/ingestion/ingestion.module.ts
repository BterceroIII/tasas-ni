import { Module } from '@nestjs/common';
import { CommonsModule } from 'src/commons/commons.module';
import { BcnPdfModule } from 'src/modules/bcn-pdf/bcn-pdf.module';
import { BcnSoapModule } from 'src/modules/bcn-soap/bcn-soap.module';
import { DocumentsModule } from 'src/modules/documents/documents.module';
import { SeriesModule } from 'src/modules/series/series.module';
import { IngestionController } from './ingestion.controller';
import { IngestionRunRepository } from './repositories/ingestion-run.repository';
import { CronTaskScheduler } from './scheduler/cron-task-scheduler';
import { TaskScheduler } from './scheduler/task-scheduler';
import { CurrenciesIngestion } from './services/currencies.ingestion';
import { IngestionService } from './services/ingestion.service';
import { OfficialRateIngestion } from './services/official-rate.ingestion';

@Module({
  imports: [
    CommonsModule,
    DocumentsModule,
    SeriesModule,
    BcnSoapModule,
    BcnPdfModule,
  ],
  controllers: [IngestionController],
  providers: [
    IngestionRunRepository,
    IngestionService,
    OfficialRateIngestion,
    CurrenciesIngestion,
    { provide: TaskScheduler, useClass: CronTaskScheduler },
  ],
})
export class IngestionModule {}
