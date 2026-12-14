import { Injectable } from '@nestjs/common';
import { sleep, todayInManagua, toIsoDate } from 'src/commons/utils/dates';
import { BcnSoapClient } from 'src/modules/bcn-soap/bcn-soap.client';
import { parseOfficialRates } from 'src/modules/bcn-soap/official-rate.parser';
import { DocumentsService } from 'src/modules/documents/documents.service';
import { OFFICIAL_RATE_CODE } from 'src/modules/series/series-codes';
import { SeriesService } from 'src/modules/series/series.service';
import {
  IngestionOutcome,
  OnSaved,
} from '../interfaces/ingestion-outcome.interface';

const FIRST_MONTH = '2012-01';
const PAUSE_MS = 1000;

@Injectable()
export class OfficialRateIngestion {
  constructor(
    private readonly soap: BcnSoapClient,
    private readonly documents: DocumentsService,
    private readonly series: SeriesService,
  ) {}

  /**
   * Loads from the month of the last saved value to the current month. The same
   * steps do the first load, resume it after a failure and update it daily.
   */
  async run(onSaved: OnSaved): Promise<IngestionOutcome> {
    const today = todayInManagua();
    const currentMonth = today.slice(0, 7);
    const latest = await this.series.findLatestObservation(
      OFFICIAL_RATE_CODE,
      new Date(today),
    );
    let month = latest ? toIsoDate(latest.period).slice(0, 7) : FIRST_MONTH;

    while (month <= currentMonth) {
      const saved = await this.loadMonth(month);
      if (saved === null) {
        // At the start of a month the service may not have it yet.
        if (month === currentMonth) return { status: 'NO_PUBLICATION' };
        throw new Error(`The service has no data for ${month}`);
      }
      onSaved(saved);

      month = nextMonth(month);
      if (month <= currentMonth) await sleep(PAUSE_MS);
    }
    return { status: 'SUCCESS' };
  }

  /** New values saved, or null when the service has no data for the month. */
  private async loadMonth(month: string): Promise<number | null> {
    const [year, number] = month.split('-').map(Number);
    const download = await this.soap.fetchMonth(year, number);
    // The original is saved before reading it: if its format changed, the file
    // is needed to find out why.
    const { document } = await this.documents.register({
      source: 'BCN_SOAP',
      logicalKey: `soap:${month}`,
      ...download,
    });

    const rates = parseOfficialRates(download.content, year, number);
    if (rates.length === 0) return null;

    const series = await this.series.findOrCreate({
      code: OFFICIAL_RATE_CODE,
      name: 'Tipo de cambio oficial del córdoba frente al dólar',
      unit: 'NIO por USD',
      frequency: 'DAILY',
      category: 'OFFICIAL_RATE',
    });
    return await this.series.saveObservations(series.id, document.id, rates);
  }
}

/** "2026-12" to "2027-01". */
export function nextMonth(month: string): string {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + 1);
  return toIsoDate(date).slice(0, 7);
}
