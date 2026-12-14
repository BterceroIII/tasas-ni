import { Module } from '@nestjs/common';
import { CommonsModule } from 'src/commons/commons.module';
import { ObservationRepository } from './repositories/observation.repository';
import { SeriesRepository } from './repositories/series.repository';
import { SeriesService } from './series.service';
import { SeriesController } from './series.controller';

@Module({
  imports: [CommonsModule],
  providers: [SeriesRepository, ObservationRepository, SeriesService],
  controllers: [SeriesController],
  exports: [SeriesService],
})
export class SeriesModule {}
