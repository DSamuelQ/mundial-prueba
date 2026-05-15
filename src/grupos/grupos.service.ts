import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Grupo } from './entities/grupo.entity';
import { CreateGrupoDto } from './dto/create-grupo.dto';
import { UpdateGrupoDto } from './dto/update-grupo.dto';

@Injectable()
export class GruposService {
  constructor(
    @InjectRepository(Grupo)
    private readonly gruposRepository: Repository<Grupo>,
  ) {}

  private normalizeAndValidate(input: Partial<CreateGrupoDto>) {
    const nombre = typeof input.nombre === 'string' ? input.nombre.trim() : undefined;
    const descripcion =
      typeof input.descripcion === 'string' ? input.descripcion.trim() : undefined;

    if (nombre !== undefined) {
      if (!nombre) throw new BadRequestException('nombre es requerido');
      if (nombre.length > 50) {
        throw new BadRequestException('nombre no puede exceder 50 caracteres');
      }
    }

    if (descripcion !== undefined) {
      if (!descripcion) throw new BadRequestException('descripcion es requerida');
      if (descripcion.length > 175) {
        throw new BadRequestException(
          'descripcion no puede exceder 175 caracteres',
        );
      }
    }

    return {
      ...(nombre !== undefined ? { nombre } : {}),
      ...(descripcion !== undefined ? { descripcion } : {}),
    };
  }

  async create(createGrupoDto: CreateGrupoDto) {
    const data = this.normalizeAndValidate(createGrupoDto);

    if (!data.nombre || !data.descripcion) {
      throw new BadRequestException('Faltan campos requeridos');
    }

    try {
      const grupo = this.gruposRepository.create(data as CreateGrupoDto);
      return await this.gruposRepository.save(grupo);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El nombre del grupo ya existe');
      }
      throw e;
    }
  }

  findAll() {
    return this.gruposRepository.find({ relations: { equipos: true } });
  }

  async findOne(id: number) {
    const grupo = await this.gruposRepository.findOne({
      where: { id_grupo: id },
      relations: { equipos: true },
    });
    if (!grupo) throw new NotFoundException('Grupo no encontrado');
    return grupo;
  }

  async update(id: number, updateGrupoDto: UpdateGrupoDto) {
    const patch = this.normalizeAndValidate(updateGrupoDto);

    const grupo = await this.gruposRepository.preload({
      id_grupo: id,
      ...patch,
    });
    if (!grupo) throw new NotFoundException('Grupo no encontrado');

    try {
      return await this.gruposRepository.save(grupo);
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El nombre del grupo ya existe');
      }
      throw e;
    }
  }

  async remove(id: number) {
    const result = await this.gruposRepository.delete({ id_grupo: id });
    if (!result.affected) throw new NotFoundException('Grupo no encontrado');
    return { deleted: true };
  }
}
