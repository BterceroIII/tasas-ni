import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IngestionSource, IngestionStatus } from 'src/generated/prisma/enums';

export class IngestionRunResponseDto {
  @ApiProperty({
    description: 'Identificador de la ejecución',
    format: 'uuid',
    example: '3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Fuente de la ingesta',
    enum: IngestionSource,
    enumName: 'IngestionSource',
    example: IngestionSource.BCN_SOAP,
  })
  @Expose()
  source!: IngestionSource;

  @ApiProperty({
    description:
      'NO_PUBLICATION: la fuente no publicó ese día. BLOCKED: el sitio pidió un captcha',
    enum: IngestionStatus,
    enumName: 'IngestionStatus',
    example: IngestionStatus.SUCCESS,
  })
  @Expose()
  status!: IngestionStatus;

  @ApiProperty({
    description: 'Inicio, en UTC',
    example: '2026-12-11T16:00:00.000Z',
  })
  @Expose()
  startedAt!: Date;

  @ApiProperty({
    description: 'Fin, en UTC. Es null mientras está en curso',
    type: Date,
    nullable: true,
    example: '2026-12-11T16:00:03.000Z',
  })
  @Expose()
  finishedAt!: Date | null;

  @ApiProperty({ description: 'Observaciones guardadas', example: 31 })
  @Expose()
  newRecords!: number;

  @ApiProperty({
    description: 'Motivo del fallo o del bloqueo',
    type: String,
    nullable: true,
    example: null,
  })
  @Expose()
  error!: string | null;
}
