import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';

export class SeriesCodeParamDto {
  @ApiProperty({
    description: 'Código de la serie',
    example: 'FX_EUR_BUY',
  })
  @Matches(/^[A-Z0-9_]{1,50}$/, {
    message: 'code must have only uppercase letters, numbers and _',
  })
  code!: string;
}
