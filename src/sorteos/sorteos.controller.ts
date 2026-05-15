import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfirmarSorteoDto } from './dto/confirmar-sorteo.dto';
import { PreviewSorteoDto } from './dto/preview-sorteo.dto';
import { SorteosService } from './sorteos.service';

@ApiTags('Sorteo')
@Controller('sorteos')
export class SorteosController {
  constructor(private readonly sorteosService: SorteosService) {}

  @Post('preview')
  @ApiOperation({
    summary:
      'Genera un sorteo (preview) sin guardar en BD. Útil para mostrar en frontend antes de confirmar.',
  })
  @ApiResponse({ status: 201, description: 'Preview generado' })
  preview(@Body() dto: PreviewSorteoDto) {
    return this.sorteosService.preview(dto.cantidad_grupos, dto.seed);
  }

  @Post('confirm')
  @ApiOperation({
    summary:
      'Confirma y guarda en BD el sorteo previamente revisado en frontend (asignación de equipos a grupos).',
  })
  @ApiResponse({ status: 201, description: 'Sorteo confirmado y guardado' })
  confirmar(@Body() dto: ConfirmarSorteoDto) {
    return this.sorteosService.confirmar(dto);
  }
}
