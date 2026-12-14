import { ApiProperty } from '@nestjs/swagger';
import { IsCalendarDate } from 'src/commons/validators/is-calendar-date';

export class ObservationsQueryDto {
  @ApiProperty({
    description: 'Primera fecha del rango, incluida',
    format: 'date',
    example: '2026-01-01',
  })
  @IsCalendarDate()
  from!: string;

  @ApiProperty({
    description: 'Última fecha del rango, incluida',
    format: 'date',
    example: '2026-01-31',
  })
  @IsCalendarDate()
  to!: string;
}
