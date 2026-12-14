import { DocumentSource } from 'src/generated/prisma/enums';

export interface RegisterDocumentInput {
  source: DocumentSource;
  logicalKey: string;
  url: string;
  contentType: string;
  content: Buffer;
}
