import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { IngestionSource, IngestionStatus } from 'src/generated/prisma/enums';

export class IngestionRunsQueryDto {
  @ApiPropertyOptional({
    description: 'Filtra por fuente',
    enum: IngestionSource,
    enumName: 'IngestionSource',
    example: IngestionSource.BCN_SOAP,
  })
  @IsOptional()
  @IsEnum(IngestionSource)
  source?: IngestionSource;

  @ApiPropertyOptional({
    description: 'Filtra por estado',
    enum: IngestionStatus,
    enumName: 'IngestionStatus',
    example: IngestionStatus.FAILED,
  })
  @IsOptional()
  @IsEnum(IngestionStatus)
  status?: IngestionStatus;

  @ApiPropertyOptional({ description: 'Página', default: 1, example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  page: number = 1;

  @ApiPropertyOptional({
    description: 'Ejecuciones por página, hasta 100',
    default: 20,
    example: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
