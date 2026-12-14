import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { SeriesCategory } from 'src/generated/prisma/enums';

export class SeriesQueryDto {
  @ApiPropertyOptional({
    description: 'Filtra las series de una categoría',
    enum: SeriesCategory,
    enumName: 'SeriesCategory',
    example: SeriesCategory.FOREIGN_CURRENCY,
  })
  @IsOptional()
  @IsEnum(SeriesCategory)
  category?: SeriesCategory;
}
