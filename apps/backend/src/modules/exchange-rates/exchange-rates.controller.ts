import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ObservationsQueryDto } from 'src/modules/series/dto/observations-query.dto';
import {
  CurrencyDateParamDto,
  CurrencyParamDto,
  DateParamDto,
} from './dto/exchange-rates-params.dto';
import {
  CurrencyRateResponseDto,
  OfficialRateResponseDto,
} from './dto/exchange-rates-response.dto';
import { ExchangeRatesService } from './exchange-rates.service';

@Controller('exchange-rates')
@ApiTags('Exchange rates')
export class ExchangeRatesController {
  constructor(private readonly exchangeRates: ExchangeRatesService) {}

  @Get('official')
  @ApiOperation({ summary: 'Tipo de cambio oficial por rango de fechas' })
  @ApiResponse({ status: 200, type: [OfficialRateResponseDto] })
  @ApiResponse({
    status: 400,
    description: 'Fechas inválidas o rango mayor a 5 años',
  })
  @ApiResponse({ status: 404, description: 'Todavía no hay datos cargados' })
  async findOfficial(
    @Query() { from, to }: ObservationsQueryDto,
  ): Promise<OfficialRateResponseDto[]> {
    return await this.exchangeRates.findOfficial(from, to);
  }

  @Get('official/latest')
  @ApiOperation({ summary: 'Último tipo de cambio oficial, hasta hoy' })
  @ApiResponse({ status: 200, type: OfficialRateResponseDto })
  @ApiResponse({ status: 404, description: 'Todavía no hay datos cargados' })
  async findLatestOfficial(): Promise<OfficialRateResponseDto> {
    return await this.exchangeRates.findLatestOfficial();
  }

  @Get('official/:date')
  @ApiOperation({ summary: 'Tipo de cambio oficial de una fecha' })
  @ApiResponse({ status: 200, type: OfficialRateResponseDto })
  @ApiResponse({ status: 400, description: 'La fecha no es válida' })
  @ApiResponse({ status: 404, description: 'No hay dato de esa fecha' })
  async findOfficialByDate(
    @Param() { date }: DateParamDto,
  ): Promise<OfficialRateResponseDto> {
    return await this.exchangeRates.findOfficialByDate(date);
  }

  @Get('currencies/:code')
  @ApiOperation({ summary: 'Otra moneda frente al dólar, por rango de fechas' })
  @ApiResponse({ status: 200, type: [CurrencyRateResponseDto] })
  @ApiResponse({
    status: 400,
    description: 'Código o fechas inválidas, o rango mayor a 5 años',
  })
  @ApiResponse({ status: 404, description: 'No hay datos de esa moneda' })
  async findCurrency(
    @Param() { code }: CurrencyParamDto,
    @Query() { from, to }: ObservationsQueryDto,
  ): Promise<CurrencyRateResponseDto[]> {
    return await this.exchangeRates.findCurrency(code, from, to);
  }

  @Get('currencies/:code/:date')
  @ApiOperation({ summary: 'Otra moneda frente al dólar, en una fecha' })
  @ApiResponse({ status: 200, type: CurrencyRateResponseDto })
  @ApiResponse({ status: 400, description: 'Código o fecha inválidos' })
  @ApiResponse({
    status: 404,
    description: 'No hay datos de esa moneda o no hubo publicación ese día',
  })
  async findCurrencyByDate(
    @Param() { code, date }: CurrencyDateParamDto,
  ): Promise<CurrencyRateResponseDto> {
    return await this.exchangeRates.findCurrencyByDate(code, date);
  }
}
