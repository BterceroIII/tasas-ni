import { Prisma } from 'src/generated/prisma/client';

export interface CurrencyRate {
  name: string;
  code: string;
  /** How the source quotes it, for example "JPY por USD" or "USD por EUR". */
  unit: string;
  buy: Prisma.Decimal;
  /** Some currencies have only one value. */
  sell: Prisma.Decimal | null;
}

export interface CurrencyRates {
  /** Date of the document, YYYY-MM-DD. */
  date: string;
  rates: CurrencyRate[];
}

const MONTHS = [
  ['ene'],
  ['feb'],
  ['mar'],
  ['abr'],
  ['may'],
  ['jun'],
  ['jul'],
  ['ago'],
  ['sep', 'sept'],
  ['oct'],
  ['nov'],
  ['dic'],
];

/** The document does not use the current ISO code for these two. */
const ISO_CODES: Record<string, string> = { SDR: 'XDR', VEF: 'VES' };

/** The official rate of the córdoba comes from the SOAP service. */
const EXCLUDED_CODES = ['NIO'];

const TITLE = /^TIPOS DE CAMBIO DE MONEDAS CON RELACI[OÓ]N AL US D[OÓ]LAR AL/;
const HEADER = /^MONEDA\s+SIMBOLO\s+COMPRA/;
const DATE = String.raw`\d{1,2}-[a-z]{3,4}-\d{2}`;
const AMOUNT = String.raw`\d[\d,]*\.\d+`;
// Name, optional date of the quote, symbol, optional 2_/ mark, buy and sell.
const ROW = new RegExp(
  String.raw`^(.+?)(?:\s+(${DATE}))?\s+([A-Z]{3})(\s+2_/)?\s+(${AMOUNT})(?:\s+(${AMOUNT}))?$`,
);

/**
 * Reads the lines of the daily document. Any row of the table that does not
 * have the known format throws: a wrong value is worse than a missing one.
 */
export function parseCurrencyRates(lines: string[]): CurrencyRates {
  const title = lines.find((line) => TITLE.test(line));
  const titleDate = title && new RegExp(`(${DATE})$`).exec(title)?.[1];
  if (!titleDate) throw new Error('The document has no title with a date');
  const date = parseDate(titleDate);

  const start = lines.findIndex((line) => HEADER.test(line));
  const end = lines.findIndex((line) => line.startsWith('NOTAS'));
  if (start === -1 || end <= start + 1) {
    throw new Error('The document has no table of currencies');
  }

  const rates: CurrencyRate[] = [];
  const seen = new Set<string>();
  for (const line of lines.slice(start + 1, end)) {
    const match = ROW.exec(line);
    if (!match) throw new Error(`Unknown row: "${line.slice(0, 100)}"`);
    const [, name, quoteDate, symbol, usdPerUnit, buy, sell] = match;

    const code = ISO_CODES[symbol] ?? symbol;
    if (seen.has(code)) throw new Error(`Repeated currency: ${code}`);
    seen.add(code);

    // An old quote was already published with its own date. Saving it with the
    // date of this document would invent a value.
    const isOld = quoteDate !== undefined && parseDate(quoteDate) !== date;
    if (isOld || EXCLUDED_CODES.includes(code)) continue;

    rates.push({
      name,
      code,
      unit: usdPerUnit ? `USD por ${code}` : `${code} por USD`,
      buy: toDecimal(buy),
      sell: sell ? toDecimal(sell) : null,
    });
  }
  return { date, rates };
}

/** "04-ago-26" to "2026-08-04". */
function parseDate(text: string): string {
  const [day, monthName, year] = text.split('-');
  const month = MONTHS.findIndex((names) => names.includes(monthName)) + 1;
  const iso = `20${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(iso)) {
    throw new Error(`Invalid date: "${text}"`);
  }
  return iso;
}

function toDecimal(text: string): Prisma.Decimal {
  const value = new Prisma.Decimal(text.replaceAll(',', ''));
  if (value.lessThanOrEqualTo(0)) throw new Error(`Invalid value: "${text}"`);
  return value;
}
