import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DocumentRepository } from './repositories/document.repository';
import { DocumentStorage } from './storage/document-storage';
import { Document } from 'src/generated/prisma/client';
import { RegisterDocumentInput } from './interfaces/register-document.interface';
import { createHash } from 'node:crypto';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly documentStorage: DocumentStorage,
  ) {}

  async findOne(id: string): Promise<Document> {
    const document = await this.documentRepository.findById(id);

    if (!document) {
      throw new NotFoundException('Documento no encontrado con id: ' + id);
    }

    return document;
  }

  async register(
    data: RegisterDocumentInput,
  ): Promise<{ document: Document; isNew: boolean }> {
    const sha256 = createHash('sha256').update(data.content).digest('hex');

    const latestDocument = await this.documentRepository.findLatestByKey(
      data.logicalKey,
    );

    if (latestDocument && latestDocument.sha256 === sha256)
      return { document: latestDocument, isNew: false };

    const storagePath = await this.documentStorage.save(data.content, sha256);
    const newDocument = await this.documentRepository.create({
      source: data.source,
      logicalKey: data.logicalKey,
      url: data.url,
      contentType: data.contentType,
      sha256,
      storagePath,
      sizeBytes: data.content.length,
      version: latestDocument ? latestDocument.version + 1 : 1,
    });

    this.logger.log(
      `Documento registrado key=${newDocument.logicalKey} version=${newDocument.version}`,
    );
    return { document: newDocument, isNew: true };
  }

  /** Saved document and its content, or null when it was never downloaded. */
  async findStored(
    logicalKey: string,
  ): Promise<{ document: Document; content: Buffer } | null> {
    const document = await this.documentRepository.findLatestByKey(logicalKey);
    if (!document) return null;
    const content = await this.documentStorage.read(document.storagePath);
    return { document, content };
  }
}
