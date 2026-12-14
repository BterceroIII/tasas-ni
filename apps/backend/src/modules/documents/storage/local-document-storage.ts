import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DocumentStorage } from './document-storage';

@Injectable()
export class LocalDocumentStorage extends DocumentStorage {
  constructor(private readonly config: ConfigService) {
    super();
  }

  async save(content: Buffer, sha256: string): Promise<string> {
    const folder = this.config.getOrThrow<string>('STORAGE_DIR');
    await mkdir(folder, { recursive: true });

    const filePath = join(folder, sha256);
    await writeFile(filePath, content);

    return filePath;
  }

  async read(path: string): Promise<Buffer> {
    return await readFile(path);
  }
}
