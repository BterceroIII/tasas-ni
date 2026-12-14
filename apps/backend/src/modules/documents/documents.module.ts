import { Module } from '@nestjs/common';
import { CommonsModule } from 'src/commons/commons.module';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { LocalDocumentStorage } from './storage/local-document-storage';
import { DocumentStorage } from './storage/document-storage';
import { DocumentRepository } from './repositories/document.repository';

@Module({
  imports: [CommonsModule],
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    {
      provide: DocumentStorage,
      useClass: LocalDocumentStorage,
    },
    DocumentRepository,
  ],
  exports: [DocumentsService],
})
export class DocumentsModule {}
