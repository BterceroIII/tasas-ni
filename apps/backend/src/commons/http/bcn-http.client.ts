import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { IncomingMessage } from 'node:http';
import { request } from 'node:https';
import { rootCertificates } from 'node:tls';
import { DIGICERT_INTERMEDIATE } from './digicert-intermediate';

/** The only hosts the app may connect to. */
const ALLOWED_HOSTS = ['www.bcn.gob.ni', 'servicios.bcn.gob.ni'];
const CERTIFICATES = [...rootCertificates, DIGICERT_INTERMEDIATE];
const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 30_000;

export interface BcnRequest {
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: string;
}

export interface BcnResponse {
  status: number;
  contentType: string;
  content: Buffer;
}

/** Downloads from the BCN with limits. It never follows redirects. */
@Injectable()
export class BcnHttpClient {
  constructor(private readonly config: ConfigService) {}

  async send(url: string, options: BcnRequest = {}): Promise<BcnResponse> {
    const target = new URL(url);
    if (target.protocol !== 'https:' || !ALLOWED_HOSTS.includes(target.host)) {
      throw new Error(`Host not allowed: ${target.protocol}//${target.host}`);
    }

    const response = await new Promise<IncomingMessage>((resolve, reject) => {
      request(target, {
        method: options.method ?? 'GET',
        headers: {
          'User-Agent': this.config.get<string>(
            'BCN_USER_AGENT',
            'tasas-ni/1.0 (proyecto educativo no oficial)',
          ),
          ...options.headers,
        },
        ca: CERTIFICATES,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
        .on('response', resolve)
        .on('error', reject)
        .end(options.body);
    });

    return {
      status: response.statusCode ?? 0,
      contentType: response.headers['content-type'] ?? '',
      content: await readLimited(response, MAX_BYTES),
    };
  }
}

/** Stops reading as soon as the limit is exceeded. */
export async function readLimited(
  stream: AsyncIterable<Buffer>,
  maxBytes: number,
): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maxBytes) throw new Error(`Response over ${maxBytes} bytes`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
