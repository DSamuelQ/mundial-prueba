import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from './entities/equipo.entity';
import { CreateEquipoDto } from './dto/create-equipo.dto';
import { UpdateEquipoDto } from './dto/update-equipo.dto';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equiposRepository: Repository<Equipo>,
  ) {}

  private normalizeAndValidate(input: Partial<CreateEquipoDto>) {
    const nombre_pais =
      typeof input.nombre_pais === 'string' ? input.nombre_pais.trim() : undefined;

    const director_tecnico =
      typeof input.director_tecnico === 'string'
        ? input.director_tecnico.trim()
        : undefined;

    const codigo_fifa_raw =
      typeof input.codigo_fifa === 'string' ? input.codigo_fifa.trim() : undefined;
    const codigo_fifa = codigo_fifa_raw?.toUpperCase();

    if (codigo_fifa !== undefined && !/^[A-Z]{3}$/.test(codigo_fifa)) {
      throw new BadRequestException(
        'codigo_fifa debe tener exactamente 3 letras (A-Z)',
      );
    }

    const ranking_fifa =
      input.ranking_fifa === undefined ? undefined : Number(input.ranking_fifa);

    if (ranking_fifa !== undefined && !Number.isInteger(ranking_fifa)) {
      throw new BadRequestException('ranking_fifa debe ser numérico');
    }

    const cant_jugadores =
      input.cant_jugadores === undefined
        ? undefined
        : Number(input.cant_jugadores);

    if (cant_jugadores !== undefined) {
      if (!Number.isInteger(cant_jugadores)) {
        throw new BadRequestException('cant_jugadores debe ser numérico');
      }
      if (cant_jugadores < 23 || cant_jugadores > 26) {
        throw new BadRequestException(
          'cant_jugadores debe estar entre 23 y 26',
        );
      }
    }

    return {
      ...(nombre_pais !== undefined ? { nombre_pais } : {}),
      ...(codigo_fifa !== undefined ? { codigo_fifa } : {}),
      ...(ranking_fifa !== undefined ? { ranking_fifa } : {}),
      ...(director_tecnico !== undefined ? { director_tecnico } : {}),
      ...(cant_jugadores !== undefined ? { cant_jugadores } : {}),
    };
  }

  async create(createEquipoDto: CreateEquipoDto) {
    const data = this.normalizeAndValidate(createEquipoDto);

    if (
      !data.nombre_pais ||
      !data.codigo_fifa ||
      data.ranking_fifa === undefined ||
      !data.director_tecnico ||
      data.cant_jugadores === undefined
    ) {
      throw new BadRequestException('Faltan campos requeridos');
    }

    try {
      const equipo = this.equiposRepository.create(data as CreateEquipoDto);
      return await this.equiposRepository.save(equipo);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El país ya existe');
      }
      throw e;
    }
  }

  findAll() {
    return this.equiposRepository.find();
  }

  async findOne(id: number) {
    const equipo = await this.equiposRepository.findOneBy({ id_equipo: id });
    if (!equipo) throw new NotFoundException('Equipo no encontrado');
    return equipo;
  }

  async update(id: number, updateEquipoDto: UpdateEquipoDto) {
    const patch = this.normalizeAndValidate(updateEquipoDto);

    const equipo = await this.equiposRepository.preload({
      id_equipo: id,
      ...patch,
    });
    if (!equipo) throw new NotFoundException('Equipo no encontrado');

    try {
      return await this.equiposRepository.save(equipo);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El país ya existe');
      }
      throw e;
    }
  }

  async remove(id: number) {
    const result = await this.equiposRepository.delete({ id_equipo: id });
    if (!result.affected) throw new NotFoundException('Equipo no encontrado');
    return { deleted: true };
  }
}
