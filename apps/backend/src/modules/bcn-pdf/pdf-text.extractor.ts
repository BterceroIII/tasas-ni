import { Injectable } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { join } from 'node:path';

const SCRIPT = join(__dirname, 'extract-text.mjs');
const MAX_PDF_BYTES = 512 * 1024; // the real ones are about 130 KB
const MAX_TEXT_BYTES = 256 * 1024;
const TIMEOUT_MS = 15_000;

@Injectable()
export class PdfTextExtractor {
  /** Lines of the PDF from top to bottom. The PDF is untrusted input. */
  async extractLines(content: Buffer): Promise<string[]> {
    if (!isPdf(content)) throw new Error('The file is not a PDF');
    if (content.length > MAX_PDF_BYTES) {
      throw new Error(`The PDF is over ${MAX_PDF_BYTES} bytes`);
    }

    const text = await new Promise<string>((resolve, reject) => {
      const child = execFile(
        process.execPath,
        [SCRIPT],
        {
          timeout: TIMEOUT_MS,
          killSignal: 'SIGKILL',
          maxBuffer: MAX_TEXT_BYTES,
          env: {}, // the process does not need any secret
        },
        (error, stdout, stderr) => {
          if (!error) return resolve(stdout);
          // A signal means that the time, memory or output limit stopped it.
          const reason = error.signal
            ? 'it exceeded the limits'
            : stderr.slice(0, 200) || 'unknown error';
          reject(new Error(`The PDF could not be read: ${reason}`));
        },
      );
      // The process can end before reading everything. The callback reports it.
      child.stdin?.on('error', () => undefined);
      child.stdin?.end(content);
    });
    return text.split('\n');
  }
}

export function isPdf(content: Buffer): boolean {
  return content.subarray(0, 5).toString('latin1') === '%PDF-';
}
