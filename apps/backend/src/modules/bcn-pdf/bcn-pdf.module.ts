import { Module } from '@nestjs/common';
import { CommonsModule } from 'src/commons/commons.module';
import { BcnPdfClient } from './bcn-pdf.client';
import { PdfTextExtractor } from './pdf-text.extractor';

@Module({
  imports: [CommonsModule],
  providers: [BcnPdfClient, PdfTextExtractor],
  exports: [BcnPdfClient, PdfTextExtractor],
})
export class BcnPdfModule {}
