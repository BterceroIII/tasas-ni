import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import { IsCalendarDate } from 'src/commons/validators/is-calendar-date';

export class DateParamDto {
  @ApiProperty({
    description: 'Fecha',
    format: 'date',
    example: '2026-08-04',
  })
  @IsCalendarDate()
  date!: string;
}

export class CurrencyParamDto {
  @ApiProperty({ description: 'Código ISO 4217', example: 'EUR' })
  @Matches(/^[A-Z]{3}$/, { message: 'code must be 3 uppercase letters' })
  code!: string;
}

export class CurrencyDateParamDto extends CurrencyParamDto {
  @ApiProperty({
    description: 'Fecha',
    format: 'date',
    example: '2026-08-04',
  })
  @IsCalendarDate()
  date!: string;
}
