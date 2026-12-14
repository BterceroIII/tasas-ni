import { ConflictException } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PdfTextExtractor } from 'src/modules/bcn-pdf/pdf-text.extractor';
import { CurrenciesIngestion } from '../services/currencies.ingestion';
import { IngestionService } from '../services/ingestion.service';
import { OfficialRateIngestion } from '../services/official-rate.ingestion';

jest.mock('src/commons/utils/dates', () => ({
  ...jest.requireActual<object>('src/commons/utils/dates'),
  sleep: () => Promise.resolve(),
  todayInManagua: () => '2012-02-10',
}));

const fixture = (path: string) =>
  readFileSync(join(__dirname, '../../../../test/fixtures', path));

const series = {
  findLatestObservation: jest.fn(),
  findOrCreate: jest.fn(),
  saveObservations: jest.fn(),
};
const documents = { register: jest.fn(), findStored: jest.fn() };
const onSaved = jest.fn();

beforeEach(() => {
  jest.resetAllMocks();
  series.findOrCreate.mockResolvedValue({ id: 'series' });
  series.saveObservations.mockResolvedValue(1);
  documents.register.mockResolvedValue({ document: { id: 'document' } });
  documents.findStored.mockResolvedValue(null);
});

describe('OfficialRateIngestion', () => {
  const soap = { fetchMonth: jest.fn() };
  const ingestion = new OfficialRateIngestion(
    soap as never,
    documents as never,
    series as never,
  );
  const month = (name: string) => ({ content: fixture(`bcn-soap/${name}`) });
  const february = () => ({
    content: Buffer.from(
      month('2012-01.xml').content.toString().replaceAll('2012-01', '2012-02'),
    ),
  });

  it('starts in 2012 and goes to the current month', async () => {
    series.findLatestObservation.mockResolvedValue(null);
    soap.fetchMonth
      .mockResolvedValueOnce(month('2012-01.xml'))
      .mockResolvedValueOnce(february());

    const outcome = await ingestion.run(onSaved);

    expect(outcome).toEqual({ status: 'SUCCESS' });
    expect(soap.fetchMonth.mock.calls).toEqual([
      [2012, 1],
      [2012, 2],
    ]);
    expect(onSaved).toHaveBeenCalledTimes(2);
  });

  it('continues from the month of the last value', async () => {
    series.findLatestObservation.mockResolvedValue({
      period: new Date('2012-02-09'),
    });
    soap.fetchMonth.mockResolvedValue(february());

    await ingestion.run(onSaved);

    expect(soap.fetchMonth.mock.calls).toEqual([[2012, 2]]);
  });

  it('does not accept a past month without data', async () => {
    series.findLatestObservation.mockResolvedValue(null);
    soap.fetchMonth.mockResolvedValue(month('2011-12.xml'));

    await expect(ingestion.run(onSaved)).rejects.toThrow('2012-01');
  });
});

describe('CurrenciesIngestion', () => {
  const pdf = { download: jest.fn() };
  const ingestion = new CurrenciesIngestion(
    pdf as never,
    new PdfTextExtractor(),
    documents as never,
    series as never,
    {} as never,
  );
  const published = (content: Buffer) => ({ status: 'published', content });
  const dates = () => pdf.download.mock.calls.map(([date]: string[]) => date);

  it('skips weekends and stops at the first block', async () => {
    pdf.download
      .mockResolvedValueOnce({ status: 'not-published' })
      .mockResolvedValueOnce({ status: 'blocked', reason: 'captcha' });

    // From Friday to Wednesday
    const outcome = await ingestion.download(
      '2026-12-04',
      '2026-12-09',
      onSaved,
    );

    expect(outcome).toEqual({
      status: 'BLOCKED',
      error: '2026-12-07: captcha',
    });
    expect(dates()).toEqual(['2026-12-04', '2026-12-07']);
  });

  it('reports a broken document and continues with the next date', async () => {
    const good = fixture('bcn-pdf/11-dic-26.pdf');
    pdf.download
      .mockResolvedValueOnce(published(good.subarray(0, 400)))
      .mockResolvedValueOnce(published(good));

    const outcome = await ingestion.download(
      '2026-12-10',
      '2026-12-11',
      onSaved,
    );

    expect(outcome.status).toBe('FAILED');
    expect(outcome.error).toMatch(/^2026-12-10: The PDF could not be read/);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('does not save a document that has another date', async () => {
    pdf.download.mockResolvedValue(published(fixture('bcn-pdf/11-dic-26.pdf')));

    const outcome = await ingestion.download(
      '2026-12-10',
      '2026-12-10',
      onSaved,
    );

    expect(outcome).toEqual({
      status: 'FAILED',
      error: '2026-12-10: The document says 2026-12-11',
    });
    expect(series.saveObservations).not.toHaveBeenCalled();
  });

  it('says that there was no publication without reporting an error', async () => {
    pdf.download.mockResolvedValue({ status: 'not-published' });

    await expect(
      ingestion.download('2026-12-12', '2026-12-12', onSaved),
    ).resolves.toEqual({ status: 'NO_PUBLICATION' });
  });
});

describe('IngestionService', () => {
  const runs = { create: jest.fn(), finish: jest.fn() };
  const officialRate = { run: jest.fn() };
  const service = new IngestionService(
    runs as never,
    officialRate as never,
    {} as never,
    {} as never,
    {} as never,
  );

  it('records a failure with what was saved, and can run again', async () => {
    runs.create.mockResolvedValue({ id: 'run', source: 'BCN_SOAP' });
    officialRate.run.mockImplementation((save: (count: number) => void) => {
      save(31);
      return Promise.reject(new Error('timeout'));
    });

    const { done } = await service.start({ source: 'BCN_SOAP' });
    await expect(service.start({ source: 'BCN_SOAP' })).rejects.toThrow(
      ConflictException,
    );
    await done;

    expect(runs.finish).toHaveBeenCalledWith('run', {
      status: 'FAILED',
      newRecords: 31,
      error: 'timeout',
    });
    await expect(service.start({ source: 'BCN_SOAP' })).resolves.toBeDefined();
  });
});
