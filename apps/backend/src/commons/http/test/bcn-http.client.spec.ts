import { ConfigService } from '@nestjs/config';
import { Readable } from 'node:stream';
import { BcnHttpClient, readLimited } from '../bcn-http.client';

describe('BcnHttpClient', () => {
  it('rejects any host or protocol out of the allowed list', async () => {
    const client = new BcnHttpClient(new ConfigService());

    for (const url of [
      'https://example.com/a.pdf',
      'http://www.bcn.gob.ni/a.pdf',
      'https://www.bcn.gob.ni.example.com/a.pdf',
      'https://www.bcn.gob.ni@example.com/a.pdf',
      'https://www.bcn.gob.ni:8443/a.pdf',
    ]) {
      await expect(client.send(url)).rejects.toThrow('Host not allowed');
    }
  });

  it('stops a response that is over the size limit', async () => {
    const stream = () => Readable.from([Buffer.alloc(6), Buffer.alloc(6)]);

    await expect(readLimited(stream(), 10)).rejects.toThrow('over 10 bytes');
    await expect(readLimited(stream(), 12)).resolves.toHaveLength(12);
  });
});
