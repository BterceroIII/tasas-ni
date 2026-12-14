import { Injectable } from '@nestjs/common';
import { BcnHttpClient } from 'src/commons/http/bcn-http.client';
import { isPdf } from './pdf-text.extractor';

const BASE_URL =
  'https://www.bcn.gob.ni/sites/default/files/estadisticas/tipo-de-cambio';

const MONTHS = [
  ['Enero', 'ene'],
  ['Febrero', 'feb'],
  ['Marzo', 'mar'],
  ['Abril', 'abr'],
  ['Mayo', 'may'],
  ['Junio', 'jun'],
  ['Julio', 'jul'],
  ['Agosto', 'ago'],
  ['Septiembre', 'sep'],
  ['Octubre', 'oct'],
  ['Noviembre', 'nov'],
  ['Diciembre', 'dic'],
];

/** Before this date the documents have other names. Import them from a folder. */
export const FIRST_DOWNLOADABLE_DATE = '2026-01-01';

export type PdfDownload =
  | { status: 'published'; url: string; contentType: string; content: Buffer }
  | { status: 'not-published' }
  | { status: 'blocked'; reason: string };

@Injectable()
export class BcnPdfClient {
  constructor(private readonly http: BcnHttpClient) {}

  /** Document of a date, YYYY-MM-DD. It makes only one request. */
  async download(date: string): Promise<PdfDownload> {
    const url = buildUrl(date);
    const { status, contentType, content } = await this.http.send(url);

    if (status === 404) return { status: 'not-published' };
    if (status === 200 && isPdf(content)) {
      return { status: 'published', url, contentType, content };
    }
    // The site answers its captcha with 200, so the status is not enough.
    if (status < 500) {
      return {
        status: 'blocked',
        reason: `HTTP ${status} with ${contentType || 'no content type'} instead of a PDF`,
      };
    }
    throw new Error(`The site answered ${status}`);
  }
}

/** "2026-08-04" to ".../2026/Agosto/04-ago-26.pdf". */
export function buildUrl(date: string): string {
  const [year, month, day] = date.split('-');
  const [folder, short] = MONTHS[Number(month) - 1];
  return `${BASE_URL}/${year}/${folder}/${day}-${short}-${year.slice(2)}.pdf`;
}
