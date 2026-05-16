import { ApiProperty } from '@nestjs/swagger';

export class PreviewSorteoDto {
  @ApiProperty({
    example: 4,
    description: 'Cantidad de grupos a formar. Debe ser > 2.',
  })
  cantidad_grupos: number;
}
