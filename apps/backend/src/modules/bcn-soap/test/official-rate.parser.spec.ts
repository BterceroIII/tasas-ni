import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseOfficialRates } from '../official-rate.parser';

const fixture = (name: string) =>
  readFileSync(join(__dirname, '../../../../test/fixtures/bcn-soap', name));

const edit = (from: string, to: string) =>
  Buffer.from(fixture('2012-01.xml').toString().replace(from, to));

describe('parseOfficialRates', () => {
  it('reads every day of a real month', () => {
    const rates = parseOfficialRates(fixture('2012-01.xml'), 2012, 1);

    expect(rates).toHaveLength(31);
    expect(rates[0].period).toEqual(new Date('2012-01-01'));
    expect(rates[0].value.toFixed(4)).toBe('22.9797');
  });

  it('returns an empty list for a real month without data', () => {
    expect(parseOfficialRates(fixture('2011-12.xml'), 2011, 12)).toEqual([]);
  });

  it('rejects external entities', () => {
    const xml = edit(
      '?>',
      '?><!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/passwd">]>',
    );

    expect(() => parseOfficialRates(xml, 2012, 1)).toThrow('DTD');
  });

  it('rejects the 0 that the service uses as "no data"', () => {
    const xml = edit('<Valor>22.9797</Valor>', '<Valor>0</Valor>');

    expect(() => parseOfficialRates(xml, 2012, 1)).toThrow('Invalid rate "0"');
  });

  it('rejects dates from another month', () => {
    expect(() => parseOfficialRates(fixture('2012-01.xml'), 2012, 2)).toThrow(
      'Unexpected date',
    );
  });

  it('rejects an answer that is not the expected XML', () => {
    for (const text of [
      '<html><body>Captcha</body></html>',
      'not xml',
      '',
      fixture('2012-01.xml').toString().slice(0, 900), // cut in half
    ]) {
      expect(() => parseOfficialRates(Buffer.from(text), 2012, 1)).toThrow();
    }
  });
});
