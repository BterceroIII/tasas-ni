import { Injectable, NotFoundException } from '@nestjs/common';
import { todayInManagua, toIsoDate } from 'src/commons/utils/dates';
import { Observation } from 'src/generated/prisma/client';
import {
  currencySeriesCode,
  OFFICIAL_RATE_CODE,
} from 'src/modules/series/series-codes';
import { SeriesService } from 'src/modules/series/series.service';
import {
  CurrencyRateResponseDto,
  OfficialRateResponseDto,
} from './dto/exchange-rates-response.dto';

@Injectable()
export class ExchangeRatesService {
  constructor(private readonly series: SeriesService) {}

  /** The source also publishes future days: the latest is the one for today. */
  async findLatestOfficial(): Promise<OfficialRateResponseDto> {
    const latest = await this.series.findLatestObservation(
      OFFICIAL_RATE_CODE,
      new Date(todayInManagua()),
    );
    if (!latest) throw new NotFoundException('Todavía no hay datos cargados');
    return toOfficialRate(latest);
  }

  async findOfficial(
    from: string,
    to: string,
  ): Promise<OfficialRateResponseDto[]> {
    const observations = await this.series.findObservations(
      OFFICIAL_RATE_CODE,
      from,
      to,
    );
    return observations.map(toOfficialRate);
  }

  async findOfficialByDate(date: string): Promise<OfficialRateResponseDto> {
    const [rate] = await this.findOfficial(date, date);
    if (!rate) throw new NotFoundException(`No hay tipo de cambio del ${date}`);
    return rate;
  }

  async findCurrency(
    code: string,
    from: string,
    to: string,
  ): Promise<CurrencyRateResponseDto[]> {
    const buyCode = currencySeriesCode(code, 'BUY');
    const sellCode = currencySeriesCode(code, 'SELL');
    const [buySeries, sellSeries] = await Promise.all([
      this.series.findByCode(buyCode),
      this.series.findByCode(sellCode),
    ]);
    if (!buySeries) throw new NotFoundException(`No hay datos de ${code}`);

    const buys = await this.series.findObservations(buyCode, from, to);
    // Some currencies have only one value, so this series does not exist.
    const sells = sellSeries
      ? await this.series.findObservations(sellCode, from, to)
      : [];
    const sellByPeriod = new Map(
      sells.map(({ period, value }) => [period.getTime(), value.toFixed(4)]),
    );
    return buys.map(({ period, value, documentId }) => ({
      code,
      date: toIsoDate(period),
      unit: buySeries.unit,
      buy: value.toFixed(4),
      sell: sellByPeriod.get(period.getTime()) ?? null,
      documentId,
    }));
  }

  async findCurrencyByDate(
    code: string,
    date: string,
  ): Promise<CurrencyRateResponseDto> {
    const [rate] = await this.findCurrency(code, date, date);
    if (!rate) {
      throw new NotFoundException(`No hay publicación de ${code} del ${date}`);
    }
    return rate;
  }
}

function toOfficialRate(observation: Observation): OfficialRateResponseDto {
  return {
    date: toIsoDate(observation.period),
    rate: observation.value.toFixed(4),
    documentId: observation.documentId,
  };
}
