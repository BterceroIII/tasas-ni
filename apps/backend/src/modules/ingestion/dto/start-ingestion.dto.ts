import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { IsCalendarDate } from 'src/commons/validators/is-calendar-date';
import { IngestionSource } from 'src/generated/prisma/enums';

export class StartIngestionDto {
  @ApiProperty({
    description:
      'BCN_SOAP: tipo de cambio oficial. BCN_DAILY_PDF: otras monedas, desde el ' +
      'sitio del BCN. LOCAL_PDF_FOLDER: otras monedas, desde la carpeta IMPORT_DIR',
    enum: IngestionSource,
    enumName: 'IngestionSource',
    example: IngestionSource.BCN_SOAP,
  })
  @IsEnum(IngestionSource)
  source!: IngestionSource;

  @ApiPropertyOptional({
    description: 'Solo para BCN_DAILY_PDF. Sin fechas, usa el día de hoy',
    format: 'date',
    example: '2026-12-07',
  })
  @IsOptional()
  @IsCalendarDate()
  from?: string;

  @ApiPropertyOptional({
    description: 'Solo para BCN_DAILY_PDF. El rango máximo es de 31 días',
    format: 'date',
    example: '2026-12-11',
  })
  @IsOptional()
  @IsCalendarDate()
  to?: string;
}
