import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { addDays, sleep } from 'src/commons/utils/dates';
import { BcnPdfClient } from 'src/modules/bcn-pdf/bcn-pdf.client';
import {
  CurrencyRates,
  parseCurrencyRates,
} from 'src/modules/bcn-pdf/currency-rates.parser';
import { PdfTextExtractor } from 'src/modules/bcn-pdf/pdf-text.extractor';
import { DocumentsService } from 'src/modules/documents/documents.service';
import { currencySeriesCode } from 'src/modules/series/series-codes';
import { SeriesService } from 'src/modules/series/series.service';
import {
  IngestionOutcome,
  OnSaved,
} from '../interfaces/ingestion-outcome.interface';

// The site shows a captcha after several requests in a row.
const PAUSE_MS = 15_000;

@Injectable()
export class CurrenciesIngestion {
  private readonly logger = new Logger(CurrenciesIngestion.name);

  constructor(
    private readonly pdf: BcnPdfClient,
    private readonly extractor: PdfTextExtractor,
    private readonly documents: DocumentsService,
    private readonly series: SeriesService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Downloads the document of each date. A range skips weekends and the dates
   * already saved. A single date is always requested, to detect corrections.
   */
  async download(
    from: string,
    to: string,
    onSaved: OnSaved,
  ): Promise<IngestionOutcome> {
    const isRange = from !== to;
    const errors: string[] = [];
    let published = 0;
    let requests = 0;

    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (isRange && isWeekend(date)) continue;
      try {
        const stored = isRange
          ? await this.documents.findStored(`pdf:${date}`)
          : null;
        if (stored) {
          onSaved(await this.saveStored(date, stored));
          published++;
          continue;
        }

        if (requests++ > 0) await sleep(PAUSE_MS);
        const result = await this.pdf.download(date);
        if (result.status === 'not-published') continue;
        if (result.status === 'blocked') {
          // Insisting would be evading the protection of the site.
          return {
            status: 'BLOCKED',
            error: [...errors, `${date}: ${result.reason}`].join('\n'),
          };
        }

        const { url, contentType, content } = result;
        const { document } = await this.documents.register({
          source: 'BCN_DAILY_PDF',
          logicalKey: `pdf:${date}`,
          url,
          contentType,
          content,
        });
        onSaved(await this.saveStored(date, { document, content }));
        published++;
      } catch (error) {
        errors.push(`${date}: ${(error as Error).message}`);
      }
    }

    if (errors.length > 0) {
      return { status: 'FAILED', error: errors.join('\n') };
    }
    return { status: published > 0 ? 'SUCCESS' : 'NO_PUBLICATION' };
  }

  /** Imports every PDF of IMPORT_DIR. The files stay in the folder. */
  async importFolder(onSaved: OnSaved): Promise<IngestionOutcome> {
    const folder = this.config.getOrThrow<string>('IMPORT_DIR');
    const files = (await readdir(folder))
      .filter((name) => name.toLowerCase().endsWith('.pdf'))
      .sort();
    if (files.length === 0) throw new Error(`There are no PDFs in ${folder}`);

    const errors: string[] = [];
    for (const file of files) {
      try {
        const content = await readFile(join(folder, file));
        const rates = await this.read(content);
        const { document } = await this.documents.register({
          source: 'BCN_DAILY_PDF',
          logicalKey: `pdf:${rates.date}`,
          url: `file:${file}`,
          contentType: 'application/pdf',
          content,
        });
        onSaved(await this.save(document.id, rates));
      } catch (error) {
        errors.push(`${file}: ${(error as Error).message}`);
      }
    }
    return errors.length > 0
      ? { status: 'FAILED', error: errors.join('\n') }
      : { status: 'SUCCESS' };
  }

  private async saveStored(
    date: string,
    stored: { document: { id: string }; content: Buffer },
  ): Promise<number> {
    const rates = await this.read(stored.content);
    if (rates.date !== date) {
      throw new Error(`The document says ${rates.date}`);
    }
    return await this.save(stored.document.id, rates);
  }

  private async read(content: Buffer): Promise<CurrencyRates> {
    return parseCurrencyRates(await this.extractor.extractLines(content));
  }

  private async save(
    documentId: string,
    { date, rates }: CurrencyRates,
  ): Promise<number> {
    const period = new Date(date);
    let saved = 0;
    for (const { name, code, unit, buy, sell } of rates) {
      for (const [side, label, value] of [
        ['BUY', 'compra', buy],
        ['SELL', 'venta', sell],
      ] as const) {
        if (!value) continue;
        const series = await this.series.findOrCreate({
          code: currencySeriesCode(code, side),
          name: `${name}, ${label}`,
          unit,
          frequency: 'DAILY',
          category: 'FOREIGN_CURRENCY',
        });
        saved += await this.series.saveObservations(series.id, documentId, [
          { period, value, page: 1 },
        ]);
      }
    }
    this.logger.log(
      `Monedas leídas date=${date} currencies=${rates.length} saved=${saved}`,
    );
    return saved;
  }
}

function isWeekend(date: string): boolean {
  return [0, 6].includes(new Date(date).getUTCDay());
}
