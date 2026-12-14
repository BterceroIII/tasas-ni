import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import {
  ADMIN_KEY_HEADER,
  AdminKeyGuard,
} from 'src/commons/guards/admin-key.guard';
import { IngestionRunResponseDto } from './dto/ingestion-run-response.dto';
import { IngestionRunsQueryDto } from './dto/ingestion-runs-query.dto';
import { StartIngestionDto } from './dto/start-ingestion.dto';
import { IngestionService } from './services/ingestion.service';

@Controller('admin/ingestion-runs')
@ApiTags('Admin')
@ApiSecurity(ADMIN_KEY_HEADER)
@ApiResponse({ status: 401, description: 'La clave no es válida' })
@UseGuards(AdminKeyGuard)
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Get()
  @ApiOperation({
    summary: 'Historial de ingestas, de la más nueva a la más vieja',
  })
  @ApiResponse({ status: 200, type: [IngestionRunResponseDto] })
  @ApiResponse({ status: 400, description: 'Filtros no válidos' })
  async findRuns(
    @Query() query: IngestionRunsQueryDto,
  ): Promise<IngestionRunResponseDto[]> {
    const runs = await this.ingestionService.findRuns(query);
    return plainToInstance(IngestionRunResponseDto, runs, {
      excludeExtraneousValues: true,
    });
  }

  @Post()
  @HttpCode(202)
  @ApiOperation({
    summary: 'Iniciar una ingesta',
    description:
      'Responde de inmediato. El resultado se consulta en el historial.',
  })
  @ApiResponse({ status: 202, type: IngestionRunResponseDto })
  @ApiResponse({ status: 400, description: 'Fuente o fechas no válidas' })
  @ApiResponse({
    status: 409,
    description: 'Ya hay una ingesta en curso de esa fuente',
  })
  async start(
    @Body() input: StartIngestionDto,
  ): Promise<IngestionRunResponseDto> {
    const { run } = await this.ingestionService.start(input);
    return plainToInstance(IngestionRunResponseDto, run, {
      excludeExtraneousValues: true,
    });
  }
}
