import { ApiProperty } from '@nestjs/swagger';

export class OfficialRateResponseDto {
  @ApiProperty({ description: 'Fecha', format: 'date', example: '2026-08-04' })
  date!: string;

  @ApiProperty({
    description: 'Córdobas por dólar, como texto para no perder exactitud',
    example: '36.6243',
  })
  rate!: string;

  @ApiProperty({
    description: 'Documento del que salió el valor. Ver GET /documents/{id}',
    format: 'uuid',
    example: '3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83',
  })
  documentId!: string;
}

export class CurrencyRateResponseDto {
  @ApiProperty({ description: 'Código ISO 4217', example: 'EUR' })
  code!: string;

  @ApiProperty({ description: 'Fecha', format: 'date', example: '2026-08-04' })
  date!: string;

  @ApiProperty({
    description:
      'Sentido de la cotización. Cambia según la moneda: no mezclar unidades',
    example: 'USD por EUR',
  })
  unit!: string;

  @ApiProperty({ description: 'Valor de compra', example: '1.1523' })
  buy!: string;

  @ApiProperty({
    description: 'Valor de venta. Es null si la fuente solo publica uno',
    type: String,
    nullable: true,
    example: '1.1524',
  })
  sell!: string | null;

  @ApiProperty({
    description: 'Documento del que salió el valor. Ver GET /documents/{id}',
    format: 'uuid',
    example: '3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83',
  })
  documentId!: string;
}
