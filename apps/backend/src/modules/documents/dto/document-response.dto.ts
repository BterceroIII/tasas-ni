import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { DocumentSource } from 'src/generated/prisma/enums';

/** Public data of a document. It leaves out storagePath, which is internal. */
export class DocumentResponseDto {
  @ApiProperty({
    description: 'Identificador del documento',
    format: 'uuid',
    example: '3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Fuente de la que se descargó',
    enum: DocumentSource,
    enumName: 'DocumentSource',
    example: DocumentSource.BCN_DAILY_PDF,
  })
  @Expose()
  source!: DocumentSource;

  @ApiProperty({
    description: 'Identifica el documento sin importar su versión',
    example: 'pdf:2026-08-04',
  })
  @Expose()
  logicalKey!: string;

  @ApiProperty({
    description: 'Versión del documento. Aumenta cuando cambia su contenido',
    example: 1,
  })
  @Expose()
  version!: number;

  @ApiProperty({
    description: 'Dirección de origen',
    example:
      'https://www.bcn.gob.ni/sites/default/files/estadisticas/tipo-de-cambio/2026/Agosto/04-ago-26.pdf',
  })
  @Expose()
  url!: string;

  @ApiProperty({
    description: 'Hash SHA-256 del archivo original, en hexadecimal',
    example: '918fea78d5427b6c1f4a950fd02169bd6ec95c9f4d1004d5813e3ba983ae74f0',
  })
  @Expose()
  sha256!: string;

  @ApiProperty({ description: 'Tamaño en bytes', example: 132295 })
  @Expose()
  sizeBytes!: number;

  @ApiProperty({
    description: 'Tipo de contenido',
    example: 'application/pdf',
  })
  @Expose()
  contentType!: string;

  @ApiProperty({
    description: 'Fecha y hora de descarga, en UTC',
    example: '2026-08-04T14:30:00.000Z',
  })
  @Expose()
  downloadedAt!: Date;
}
