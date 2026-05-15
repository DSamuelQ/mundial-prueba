import { ApiProperty } from '@nestjs/swagger';

export class CreateGrupoDto {
  @ApiProperty({ example: 'Grupo A', description: 'Nombre del grupo (único)' })
  nombre: string;

  @ApiProperty({
    example: 'Grupo con selecciones favoritas',
    description: 'Descripción del grupo',
  })
  descripcion?: string;
}
