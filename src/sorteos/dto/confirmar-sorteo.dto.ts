import { ApiProperty } from '@nestjs/swagger';

export class ConfirmarSorteoGrupoDto {
  @ApiProperty({ example: 1, description: 'ID del grupo' })
  id_grupo: number;

  @ApiProperty({
    example: [10, 11, 12],
    description: 'IDs de equipos asignados a este grupo',
  })
  equipos: number[];
}

export class ConfirmarSorteoDto {
  @ApiProperty({ example: 4, description: 'Cantidad de grupos a confirmar' })
  cantidad_grupos: number;

  @ApiProperty({
    type: [ConfirmarSorteoGrupoDto],
    description: 'Asignación de equipos por grupo',
  })
  grupos: ConfirmarSorteoGrupoDto[];
}
