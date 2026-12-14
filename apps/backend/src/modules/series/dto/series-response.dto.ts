import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { SeriesCategory, SeriesFrequency } from 'src/generated/prisma/enums';

export class SeriesResponseDto {
  @ApiProperty({
    description: 'Código único de la serie',
    example: 'FX_EUR_BUY',
  })
  @Expose()
  code!: string;

  @ApiProperty({ description: 'Nombre de la serie', example: 'Euro, compra' })
  @Expose()
  name!: string;

  @ApiProperty({
    description: 'Unidad de los valores',
    example: 'Dólares por euro',
  })
  @Expose()
  unit!: string;

  @ApiProperty({
    description: 'Cada cuánto se publica un valor',
    enum: SeriesFrequency,
    enumName: 'SeriesFrequency',
    example: SeriesFrequency.DAILY,
  })
  @Expose()
  frequency!: SeriesFrequency;

  @ApiProperty({
    description: 'Categoría de la serie',
    enum: SeriesCategory,
    enumName: 'SeriesCategory',
    example: SeriesCategory.FOREIGN_CURRENCY,
  })
  @Expose()
  category!: SeriesCategory;
}
