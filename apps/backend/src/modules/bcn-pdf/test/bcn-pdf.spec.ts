import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { BcnPdfClient } from '../bcn-pdf.client';
import { parseCurrencyRates } from '../currency-rates.parser';
import { PdfTextExtractor } from '../pdf-text.extractor';

const FOLDER = join(__dirname, '../../../../test/fixtures/bcn-pdf');
const extractor = new PdfTextExtractor();
const read = async (file: string) =>
  parseCurrencyRates(
    await extractor.extractLines(readFileSync(join(FOLDER, file))),
  );

const table = (...rows: string[]) => [
  'TIPOS DE CAMBIO DE MONEDAS CON RELACION AL US DÓLAR AL : 04-ago-26',
  'MONEDA SIMBOLO COMPRA 1_/ VENTA 1_/',
  ...rows,
  'NOTAS:',
];

describe('Daily document of currencies', () => {
  it('reads a normal day', async () => {
    const { date, rates } = await read('04-ago-26.pdf');
    const find = (code: string) => {
      const rate = rates.find((item) => item.code === code);
      return (
        rate && [rate.unit, rate.buy.toFixed(4), rate.sell?.toFixed(4) ?? null]
      );
    };

    expect(date).toBe('2026-08-04');
    expect(rates).toHaveLength(39); // 41 rows without NIO and the old sucre
    expect(find('JPY')).toEqual(['JPY por USD', '157.4200', '157.4500']);
    expect(find('EUR')).toEqual(['USD por EUR', '1.1523', '1.1524']);
    expect(find('HNL')).toEqual(['HNL por USD', '26.8551', null]);
    expect(find('XDR')).toEqual(['USD por XDR', '1.3652', null]);
    expect(find('VES')).toEqual(['VES por USD', '745.6177', '745.6177']);
    expect(find('NIO')).toBeUndefined();
  });

  it('reads every real document, from 2025 to 2026', async () => {
    const dates: string[] = [];
    for (const file of readdirSync(FOLDER)) {
      const { date, rates } = await read(file);
      expect(rates.length).toBeGreaterThanOrEqual(38);
      dates.push(date);
    }

    expect(dates.sort()).toEqual([
      '2025-01-21',
      '2025-04-21',
      '2025-05-23',
      '2026-01-26',
      '2026-04-17',
      '2026-08-04',
      '2026-12-11',
    ]);
  });

  it('skips a quote that belongs to another date', async () => {
    // The document of January 26 has the SDR of January 23.
    const { rates } = await read('26-ene-26.pdf');

    expect(rates.some(({ code }) => code === 'XDR')).toBe(false);
  });

  it('accepts a new currency', () => {
    const { rates } = parseCurrencyRates(
      table('MONEDA NUEVA ZZZ 1,234.5000 1,235.0000'),
    );

    expect(rates[0]).toMatchObject({ name: 'MONEDA NUEVA', code: 'ZZZ' });
    expect(rates[0].buy.toFixed(4)).toBe('1234.5000');
  });

  it('rejects incomplete or repeated rows and unknown formats', () => {
    for (const lines of [
      table('EURO EUR 2_/'),
      table('EURO 1.1523 1.1524'),
      table('EURO EUR 1.1 1.2', 'EURO EUR 1.1 1.2'),
      table('EURO EUR 0.0000 1.2'),
      table(),
      ['<html>'],
    ]) {
      expect(() => parseCurrencyRates(lines)).toThrow();
    }
  });

  it('reports a broken PDF without breaking the app', async () => {
    const real = readFileSync(join(FOLDER, '04-ago-26.pdf'));

    await expect(
      extractor.extractLines(Buffer.from('<html>captcha</html>')),
    ).rejects.toThrow('not a PDF');
    await expect(
      extractor.extractLines(real.subarray(0, 60_000)),
    ).rejects.toThrow('could not be read: Invalid PDF structure');
    await expect(
      extractor.extractLines(Buffer.concat([real, Buffer.alloc(512 * 1024)])),
    ).rejects.toThrow('over 524288 bytes');
  });

  it('stops a small PDF that expands to 490 MB', async () => {
    const page = deflateSync(Buffer.alloc(490 * 1024 * 1024, ' '));
    const bomb = Buffer.concat([
      Buffer.from(
        '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n' +
          '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
          '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 9 9]/Contents 4 0 R>>endobj\n' +
          `4 0 obj<</Length ${page.length}/Filter/FlateDecode>>stream\n`,
      ),
      page,
      Buffer.from('\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF'),
    ]);

    await expect(extractor.extractLines(bomb)).rejects.toThrow(
      'it exceeded the limits',
    );
  });

  it('tells apart a published, a missing and a blocked document', async () => {
    const answer = (status: number, text: string) =>
      new BcnPdfClient({
        send: () =>
          Promise.resolve({
            status,
            contentType: 'text/html',
            content: Buffer.from(text),
          }),
      } as never).download('2026-08-04');

    await expect(answer(200, '%PDF-1.7')).resolves.toMatchObject({
      status: 'published',
      url: expect.stringMatching(/2026\/Agosto\/04-ago-26\.pdf$/) as string,
    });
    await expect(answer(404, '')).resolves.toEqual({ status: 'not-published' });
    await expect(answer(200, '<html>Captcha')).resolves.toMatchObject({
      status: 'blocked',
    });
    await expect(answer(503, '')).rejects.toThrow('503');
  });
});
