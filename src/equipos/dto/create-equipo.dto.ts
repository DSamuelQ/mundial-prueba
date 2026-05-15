import { ApiProperty } from '@nestjs/swagger';

export class CreateEquipoDto {
  @ApiProperty({ example: 'Argentina', description: 'País (no se repite)' })
  nombre_pais: string;

  @ApiProperty({ example: 'ARG', description: 'Código FIFA (3 letras)' })
  codigo_fifa: string;

  @ApiProperty({ example: 1, description: 'Ranking FIFA (numérico)' })
  ranking_fifa: number;

  @ApiProperty({ example: 'Lionel Scaloni', description: 'Director técnico' })
  director_tecnico: string;

  @ApiProperty({ example: 26, description: 'Cantidad de jugadores (23-26)' })
  cant_jugadores: number;
}
