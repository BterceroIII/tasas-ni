import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { Prisma } from 'src/generated/prisma/client';

export interface OfficialRate {
  period: Date;
  value: Prisma.Decimal;
}

interface SoapResponse {
  Envelope?: {
    Body?: {
      RecuperaTC_MesResponse?: {
        RecuperaTC_MesResult?: {
          Detalle_TC?: '' | { Tc?: { Fecha?: string; Valor?: string }[] };
        };
      };
    };
  };
}

const parser = new XMLParser({
  ignoreAttributes: true,
  removeNSPrefix: true,
  parseTagValue: false, // keeps the decimals as text
  processEntities: false,
  isArray: (name) => name === 'Tc',
});

/**
 * Reads the answer of RecuperaTC_Mes. Anything unexpected throws: it is better
 * to have no data than wrong data. A month without data returns [].
 */
export function parseOfficialRates(
  content: Buffer,
  year: number,
  month: number,
): OfficialRate[] {
  const xml = content.toString('utf8');
  // XXE and entity bombs need a DTD. The real service never sends one.
  if (/<!(DOCTYPE|ENTITY)/i.test(xml)) {
    throw new Error('The XML has a DTD, which is not allowed');
  }
  if (XMLValidator.validate(xml) !== true) {
    throw new Error('The answer is not valid XML');
  }

  const response = parser.parse(xml) as SoapResponse;
  const detail =
    response.Envelope?.Body?.RecuperaTC_MesResponse?.RecuperaTC_MesResult
      ?.Detalle_TC;
  if (detail === undefined) {
    throw new Error('The XML is not an answer of RecuperaTC_Mes');
  }
  if (detail === '') return [];

  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const seen = new Set<string>();
  return (detail.Tc ?? []).map(({ Fecha: date = '', Valor: value = '' }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !date.startsWith(prefix)) {
      throw new Error(`Unexpected date "${date}" in ${prefix}`);
    }
    if (seen.has(date)) throw new Error(`Repeated date ${date}`);
    seen.add(date);
    if (!/^\d+(\.\d+)?$/.test(value) || Number(value) <= 0) {
      throw new Error(`Invalid rate "${value}" on ${date}`);
    }
    return { period: new Date(date), value: new Prisma.Decimal(value) };
  });
}
