import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from 'src/commons/prisma/prisma.service';
import { createApp } from './create-app';

describe('Documents (e2e)', () => {
  const logicalKey = 'e2e:documents';
  let app: NestExpressApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    await prisma.document.deleteMany({ where: { logicalKey } });
  });

  afterAll(async () => {
    await prisma.document.deleteMany({ where: { logicalKey } });
    await app.close();
  });

  it('returns a document without its internal path', async () => {
    const { storagePath, downloadedAt, ...expected } =
      await prisma.document.create({
        data: {
          source: 'BCN_DAILY_PDF',
          logicalKey,
          version: 1,
          url: 'https://www.bcn.gob.ni/04-ago-26.pdf',
          sha256: 'a'.repeat(64),
          sizeBytes: 132295,
          contentType: 'application/pdf',
          storagePath: 'storage/secret',
        },
      });

    const response = await request(app.getHttpServer())
      .get(`/api/v1/documents/${expected.id}`)
      .expect(200);

    expect(response.body).toEqual({
      ...expected,
      downloadedAt: downloadedAt.toISOString(),
    });
    expect(response.text).not.toContain(storagePath);
  });

  it('answers 404 when the document does not exist', () => {
    return request(app.getHttpServer())
      .get('/api/v1/documents/3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83')
      .expect(404);
  });

  it('answers 400 when the id is not a UUID', () => {
    return request(app.getHttpServer())
      .get('/api/v1/documents/abc')
      .expect(400);
  });
});
