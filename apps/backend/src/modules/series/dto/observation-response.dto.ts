import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import type { Observation } from 'src/generated/prisma/client';

export class ObservationResponseDto {
  @ApiProperty({
    description: 'Fecha del valor',
    format: 'date',
    example: '2026-08-04',
  })
  @Expose()
  @Transform(({ obj }: { obj: Observation }) =>
    obj.period.toISOString().slice(0, 10),
  )
  period!: string;

  @ApiProperty({
    description: 'Valor con 4 decimales, como texto para no perder exactitud',
    example: '1.1523',
  })
  @Expose()
  // Without Type, class-transformer tries to copy the Decimal and throws.
  @Type(() => String)
  @Transform(({ obj }: { obj: Observation }) => obj.value.toFixed(4))
  value!: string;

  @ApiProperty({
    description: 'Aumenta cuando la fuente corrige el valor',
    example: 1,
  })
  @Expose()
  revision!: number;

  @ApiProperty({
    description: 'Documento del que salió el valor',
    format: 'uuid',
    example: '3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83',
  })
  @Expose()
  documentId!: string;
}
