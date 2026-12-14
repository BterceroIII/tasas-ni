import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { DocumentResponseDto } from './dto/document-response.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';

@Controller('documents')
@ApiTags('Documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un documento por su ID' })
  @ApiResponse({
    status: 200,
    description: 'Documento encontrado',
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Documento no encontrado',
  })
  @ApiResponse({
    status: 400,
    description: 'El id no es un UUID válido',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.findOne(id);
    return plainToInstance(DocumentResponseDto, document, {
      excludeExtraneousValues: true,
    });
  }
}
