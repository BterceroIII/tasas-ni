import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SeriesRepository } from './repositories/series.repository';
import { ObservationRepository } from './repositories/observation.repository';
import { NewObservation } from './interfaces/new-observation.interface';
import {
  Observation,
  Prisma,
  Series,
  SeriesCategory,
} from 'src/generated/prisma/client';

@Injectable()
export class SeriesService {
  private readonly logger = new Logger(SeriesService.name);

  constructor(
    private readonly seriesRepository: SeriesRepository,
    private readonly observationsRepository: ObservationRepository,
  ) {}

  async findAll(category?: SeriesCategory): Promise<Series[]> {
    const series = await this.seriesRepository.findAll(category);
    return series;
  }

  async findObservations(
    code: string,
    from: string,
    to: string,
  ): Promise<Observation[]> {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    if (fromDate > toDate) {
      throw new BadRequestException(
        'La fecha de inicio no puede ser mayor a la fecha de fin',
      );
    }

    const maxDate = new Date(fromDate);
    maxDate.setUTCFullYear(maxDate.getUTCFullYear() + 5);

    if (toDate > maxDate)
      throw new BadRequestException('El rango no puede superar 5 años');
    const series = await this.findByCodeOrThrow(code);

    return await this.observationsRepository.findCurrentByRange(
      series.id,
      fromDate,
      toDate,
    );
  }

  async findAllObservations(code: string): Promise<Observation[]> {
    const series = await this.findByCodeOrThrow(code);
    return await this.observationsRepository.findCurrentByRange(series.id);
  }

  /** Newest value whose period is not after `until`. */
  async findLatestObservation(
    code: string,
    until: Date,
  ): Promise<Observation | null> {
    const series = await this.findByCode(code);
    if (!series) return null;
    return await this.observationsRepository.findLatest(series.id, until);
  }

  async findByCode(code: string): Promise<Series | null> {
    return await this.seriesRepository.findByCode(code);
  }

  async findOrCreate(data: Prisma.SeriesCreateInput): Promise<Series> {
    const series = await this.seriesRepository.findOrCreate(data);
    // A value with another unit (for example, an inverted quote) would corrupt
    // the series without any visible error.
    if (series.unit !== data.unit) {
      throw new Error(
        `Series ${data.code} uses "${series.unit}" and the source now sends "${data.unit}"`,
      );
    }
    return series;
  }

  /**
   * Saves only new or corrected values and returns how many were saved. A
   * correction keeps the previous value and adds the next revision.
   */
  async saveObservations(
    seriesId: string,
    documentId: string,
    values: NewObservation[],
  ): Promise<number> {
    if (values.length === 0) return 0;

    const times = values.map(({ period }) => period.getTime());
    const current = await this.observationsRepository.findCurrentByRange(
      seriesId,
      new Date(Math.min(...times)),
      new Date(Math.max(...times)),
    );
    const currentByPeriod = new Map(
      current.map((observation) => [observation.period.getTime(), observation]),
    );

    const rows: Prisma.ObservationCreateManyInput[] = [];
    for (const { period, value, page, table } of values) {
      // The column keeps 4 decimals. Comparing more would find a false
      // correction on every run.
      const rounded = value.toDecimalPlaces(4);
      const existing = currentByPeriod.get(period.getTime());
      if (existing?.value.equals(rounded)) continue;

      if (existing) {
        this.logger.warn(
          `Valor corregido seriesId=${seriesId} period=${period.toISOString().slice(0, 10)} before=${existing.value.toString()} after=${rounded.toString()}`,
        );
      }
      rows.push({
        seriesId,
        documentId,
        period,
        value: rounded,
        revision: (existing?.revision ?? 0) + 1,
        page,
        table,
      });
    }

    if (rows.length === 0) return 0;
    return await this.observationsRepository.createMany(rows);
  }

  private async findByCodeOrThrow(code: string): Promise<Series> {
    const series = await this.findByCode(code);
    if (!series) throw new NotFoundException('No se encontró la serie');
    return series;
  }
}
