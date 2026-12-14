import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { SeriesService } from './series.service';
import { SeriesResponseDto } from './dto/series-response.dto';
import {
  ApiOperation,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ObservationResponseDto } from './dto/observation-response.dto';
import { plainToInstance } from 'class-transformer';
import { ObservationsQueryDto } from './dto/observations-query.dto';
import { SeriesQueryDto } from './dto/series-query.dto';
import { SeriesCodeParamDto } from './dto/series-code-param.dto';

@Controller('series')
@ApiTags('Series')
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las series' })
  @ApiResponse({
    status: 200,
    description: 'Series obtenidas correctamente',
    type: [SeriesResponseDto],
  })
  @ApiResponse({ status: 400, description: 'La categoría no es válida' })
  async findAll(@Query() query: SeriesQueryDto): Promise<SeriesResponseDto[]> {
    const series = await this.seriesService.findAll(query.category);
    return plainToInstance(SeriesResponseDto, series, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':code/observations')
  @ApiOperation({ summary: 'Obtener las observaciones de una serie' })
  @ApiResponse({
    status: 200,
    description: 'Observaciones obtenidas correctamente',
    type: [ObservationResponseDto],
  })
  @ApiResponse({
    status: 400,
    description: 'Fechas inválidas o rango mayor a 5 años',
  })
  @ApiResponse({ status: 404, description: 'La serie no existe' })
  async findObservations(
    @Param() { code }: SeriesCodeParamDto,
    @Query() query: ObservationsQueryDto,
  ): Promise<ObservationResponseDto[]> {
    const observations = await this.seriesService.findObservations(
      code,
      query.from,
      query.to,
    );
    return plainToInstance(ObservationResponseDto, observations, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':code/observations.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @ApiOperation({ summary: 'Exportar la serie completa a CSV' })
  @ApiProduces('text/csv')
  @ApiResponse({
    status: 200,
    description: 'Archivo CSV con fecha, valor, revisión y documento',
    schema: {
      type: 'string',
      example:
        'period,value,revision,document_id\n2026-08-04,1.1523,1,3f2b8c1e-7a4d-4e9b-9c55-1d0f6a2b7e83\n',
    },
  })
  @ApiResponse({ status: 400, description: 'El código no es válido' })
  @ApiResponse({ status: 404, description: 'La serie no existe' })
  async exportObservations(
    @Param() { code }: SeriesCodeParamDto,
  ): Promise<string> {
    const observations = await this.seriesService.findAllObservations(code);
    const lines = observations.map(({ period, value, revision, documentId }) =>
      [
        period.toISOString().slice(0, 10),
        value.toFixed(4),
        revision,
        documentId,
      ].join(','),
    );
    return ['period,value,revision,document_id', ...lines, ''].join('\n');
  }
}
