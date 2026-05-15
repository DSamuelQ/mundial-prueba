import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PreviewSorteoDto {
  @ApiProperty({
    example: 4,
    description: 'Cantidad de grupos a formar. Debe ser > 2.',
  })
  cantidad_grupos: number;

  @ApiPropertyOptional({
    example: 'mi-seed-123',
    description:
      'Seed opcional para generar el mismo sorteo (útil para regenerar). Si no se envía, es aleatorio.',
  })
  seed?: string;
}
