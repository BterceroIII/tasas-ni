import type { NestExpressApplication } from '@nestjs/platform-express';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { PrismaService } from 'src/commons/prisma/prisma.service';
import { BcnSoapClient } from 'src/modules/bcn-soap/bcn-soap.client';
import { IngestionService } from 'src/modules/ingestion/services/ingestion.service';
import { ADMIN_KEY, createApp } from './create-app';

const ADMIN = '/api/v1/admin/ingestion-runs';

describe('Rates (e2e)', () => {
  const storage = mkdtempSync(join(tmpdir(), 'tasas-ni-'));
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let ingestion: IngestionService;

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/v1${path}`);

  const clean = async () => {
    await prisma.observation.deleteMany();
    await prisma.series.deleteMany();
    await prisma.document.deleteMany();
    await prisma.ingestionRun.deleteMany();
  };

  /** Runs an ingestion to its end and returns its record. */
  const run = async (source: 'LOCAL_PDF_FOLDER' | 'BCN_SOAP') => {
    const { run, done } = await ingestion.start({ source });
    await done;
    return await prisma.ingestionRun.findUniqueOrThrow({
      where: { id: run.id },
    });
  };

  beforeAll(async () => {
    process.env.STORAGE_DIR = storage;
    process.env.IMPORT_DIR = join(__dirname, '../fixtures/bcn-pdf');
    app = await createApp();
    prisma = app.get(PrismaService);
    ingestion = app.get(IngestionService);
    await clean();
  });

  afterAll(async () => {
    await clean();
    await app.close();
    rmSync(storage, { recursive: true });
  });

  it('protects the admin endpoints', async () => {
    await get('/admin/ingestion-runs').expect(401);
    await request(app.getHttpServer())
      .post(ADMIN)
      .set('X-Admin-Key', 'wrong')
      .send({ source: 'LOCAL_PDF_FOLDER' })
      .expect(401);

    expect(await prisma.ingestionRun.count()).toBe(0);
  });

  it('imports the real PDFs, and a second import saves nothing', async () => {
    const first = await run('LOCAL_PDF_FOLDER');
    const second = await run('LOCAL_PDF_FOLDER');

    expect(first).toMatchObject({ status: 'SUCCESS', error: null });
    expect(first.newRecords).toBeGreaterThan(400);
    expect(second).toMatchObject({ status: 'SUCCESS', newRecords: 0 });
    expect(await prisma.document.count()).toBe(7);
  });

  it('returns a currency with its unit and its document', async () => {
    const response = await get('/exchange-rates/currencies/EUR/2026-08-04')
      .expect(200)
      .expect('X-Data-Source', /BCN/)
      .expect('X-Disclaimer', /no oficial/);
    const rate = response.body as { documentId: string };

    expect(rate).toMatchObject({
      date: '2026-08-04',
      unit: 'USD por EUR',
      buy: '1.1523',
      sell: '1.1524',
    });
    await get(`/documents/${rate.documentId}`).expect(200);
    const honduras = await get('/exchange-rates/currencies/HNL/2026-08-04');
    expect(honduras.body).toMatchObject({ buy: '26.8551', sell: null });
  });

  it('exports a series to CSV', async () => {
    const { text } = await get('/series/FX_EUR_BUY/observations.csv')
      .expect(200)
      .expect('Content-Type', /text\/csv/);
    const lines = text.trim().split('\n');

    expect(lines[0]).toBe('period,value,revision,document_id');
    expect(lines).toHaveLength(8);
    expect(text).toContain('2026-08-04,1.1523,1,');
  });

  it('answers 400 to bad parameters and 404 when there is no data', async () => {
    for (const path of [
      '/exchange-rates/official/2026-02-30',
      '/exchange-rates/currencies/eur/2026-08-04',
      '/exchange-rates/currencies/EUR?from=2020-01-01&to=2026-01-01',
      '/series/..%2Fx/observations.csv',
    ]) {
      await get(path).expect(400);
    }
    for (const path of [
      '/exchange-rates/official/latest',
      '/exchange-rates/currencies/EUR/2026-08-05',
      '/exchange-rates/currencies/ZZZ/2026-08-04',
      '/series/NOPE/observations.csv',
    ]) {
      await get(path).expect(404);
    }
  });

  it('records a failure of the source and keeps answering', async () => {
    jest
      .spyOn(app.get(BcnSoapClient), 'fetchMonth')
      .mockRejectedValue(new Error('timeout'));

    expect(await run('BCN_SOAP')).toMatchObject({
      status: 'FAILED',
      error: 'timeout',
    });
    await get('/exchange-rates/currencies/EUR/2026-08-04').expect(200);

    const failed = await get('/admin/ingestion-runs?status=FAILED')
      .set('X-Admin-Key', ADMIN_KEY)
      .expect(200);
    expect(failed.body).toHaveLength(1);
  });
});
