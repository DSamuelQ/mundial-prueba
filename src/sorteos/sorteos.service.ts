import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Grupo } from '../grupos/entities/grupo.entity';
import { Sorteo } from './sorteo.entity';
import { ConfirmarSorteoDto } from './dto/confirmar-sorteo.dto';

@Injectable()
export class SorteosService {
  constructor(
    @InjectRepository(Grupo)
    private readonly gruposRepository: Repository<Grupo>,
    @InjectRepository(Equipo)
    private readonly equiposRepository: Repository<Equipo>,
    @InjectRepository(Sorteo)
    private readonly sorteosRepository: Repository<Sorteo>,
  ) {}

  // Función para barajar equipos aleatoriamente
  private shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Validaciones
  private async validateCantidadGrupos(n: number) {
    // Si la entrada no es un numero entero
    if (!Number.isInteger(n)) {
      throw new BadRequestException('La cantidad de grupos debe ser numérica');
    }
    // Si la entrada es menor a 2 no debe dejar crear el sorteo
    if (n < 2) {
      throw new BadRequestException('La cantidad de grupos debe ser mínimo 2');
    }

    const totalGrupos = await this.gruposRepository.count();
    // Si la entrada es mayor a los grupos existenes
    if (n > totalGrupos) {
      throw new BadRequestException(
        'La cantidad de grupos no puede ser mayor a los que existen en la DB',
      );
    }
  }

  // Función para generar el sorteo (previsualizar y no guardar en la DB)
  async preview(cantidadGrupos: number) {
    const n = Number(cantidadGrupos);
    await this.validateCantidadGrupos(n);

    const equipos = await this.equiposRepository.find({
      order: { id_equipo: 'ASC' },
    });
    const totalEquipos = equipos.length;
    if (totalEquipos === 0) {
      throw new BadRequestException('No hay equipos para asignar');
    }

    // Función matemática para verificar que se distribuyan equitativamente
    if (totalEquipos % n !== 0) {
      throw new BadRequestException(
        `No se puede distribuir equitativamente: hay ${totalEquipos} equipos y ${n} grupos`,
      );
    }

    const grupos = await this.gruposRepository.find({
      order: { id_grupo: 'ASC' },
      take: n,
    });

    if (grupos.length !== n) {
      throw new BadRequestException(
        'No existen suficientes grupos en la DB para formar la cantidad solicitada',
      );
    }

    const equiposPorGrupo = totalEquipos / n;
    const previewId = randomUUID();

    // Se barajan los equipos
    this.shuffle(equipos);

    // Se asignan a los grupos de forma equitativa
    const gruposPreview = grupos.map((g) => ({
      id_grupo: g.id_grupo,
      nombre: g.nombre,
      descripcion: g.descripcion,
      equipos: [] as Equipo[],
    }));

    for (let idx = 0; idx < equipos.length; idx++) {
      const groupIndex = Math.floor(idx / equiposPorGrupo);
      gruposPreview[groupIndex].equipos.push(equipos[idx]);
    }

    return {
      previewId,
      cantidad_grupos: n,
      equipos_por_grupo: equiposPorGrupo,
      grupos: gruposPreview,
    };
  }

  // Función para guardar el sorteo previsualizado en la DB
  private toFechaSorteo(value: Date | string | null | undefined): string {
    if (!value) return '';
    const d = value instanceof Date ? value : new Date(value);
    return d.toISOString().slice(0, 10);
  }

  async confirmar(dto: ConfirmarSorteoDto) {
    const n = Number(dto.cantidad_grupos);
    await this.validateCantidadGrupos(n);

    // Validaciones 
    if (!Array.isArray(dto.grupos) || dto.grupos.length !== n) {
      throw new BadRequestException('La asignación de grupos no coincide con la cantidad solicitada');
    }

    const groupIds = dto.grupos.map((g) => Number(g.id_grupo));
    if (groupIds.some((id) => !Number.isInteger(id))) {
      throw new BadRequestException('id_grupo debe ser numérico');
    }

    const uniqueGroupIds = new Set(groupIds);
    if (uniqueGroupIds.size !== groupIds.length) {
      throw new BadRequestException('No se permiten grupos duplicados en la confirmación');
    }

    const equiposIdsFlat = dto.grupos.flatMap((g) => g.equipos ?? []).map((id) => Number(id));
    if (equiposIdsFlat.some((id) => !Number.isInteger(id))) {
      throw new BadRequestException('Los IDs de equipos deben ser numéricos');
    }

    const totalEquipos = await this.equiposRepository.count();
    if (equiposIdsFlat.length !== totalEquipos) {
      throw new BadRequestException(
        'La confirmación debe incluir todos los equipos (no pueden quedar sin asignar)',
      );
    }

    const equiposPorGrupo = totalEquipos / n;
    if (!Number.isInteger(equiposPorGrupo)) {
      throw new BadRequestException(
        `No se puede distribuir equitativamente: hay ${totalEquipos} equipos y ${n} grupos`,
      );
    }

    for (const g of dto.grupos) {
      if (!Array.isArray(g.equipos) || g.equipos.length !== equiposPorGrupo) {
        throw new BadRequestException(
          'Todos los grupos tienen que tener la misma cantidad de equipos',
        );
      }
    }

    // Verificación de duplicados en la asignación de equipos
    const uniqueEquipoIds = new Set(equiposIdsFlat);
    if (uniqueEquipoIds.size !== equiposIdsFlat.length) {
      throw new BadRequestException('No se permiten equipos duplicados en la asignación');
    }

    const grupos = await this.gruposRepository.find({
      where: { id_grupo: In(groupIds) },
    });
    if (grupos.length !== n) {
      throw new BadRequestException('Alguno de los grupos no existe en la DB');
    }
    const grupoById = new Map(grupos.map((g) => [g.id_grupo, g]));

    const equipos = await this.equiposRepository.find({
      where: { id_equipo: In(equiposIdsFlat) },
    });
    if (equipos.length !== totalEquipos) {
      throw new BadRequestException('Alguno de los equipos no existe en la DB');
    }
    const equipoById = new Map(equipos.map((e) => [e.id_equipo, e]));

    // Resetea asignaciones y aplica las nuevas
    await this.equiposRepository
      .createQueryBuilder()
      .update(Equipo)
      .set({ grupo: null })
      .execute();

    const toSave: Equipo[] = [];
    for (const g of dto.grupos) {
      const grupo = grupoById.get(Number(g.id_grupo));
      if (!grupo) continue;
      for (const eid of g.equipos) {
        const equipo = equipoById.get(Number(eid));
        if (!equipo) continue;
        equipo.grupo = grupo;
        toSave.push(equipo);
      }
    }

    await this.equiposRepository.save(toSave);

    // Guardar snapshot del sorteo (con detalle suficiente para listar luego)
    const snapshotGrupos = dto.grupos.map((g) => {
      const grupo = grupoById.get(Number(g.id_grupo));

      return {
        id_grupo: Number(g.id_grupo),
        nombre: grupo?.nombre ?? null,
        descripcion: grupo?.descripcion ?? null,
        equipos: (g.equipos ?? [])
          .map((eid) => equipoById.get(Number(eid)))
          .filter((e): e is Equipo => !!e)
          .map((e) => ({
            id_equipo: e.id_equipo,
            nombre_pais: e.nombre_pais,
            codigo_fifa: e.codigo_fifa,
            ranking_fifa: e.ranking_fifa,
          })),
      };
    });

    const snapshot = { cantidad_grupos: n, grupos: snapshotGrupos };
    await this.sorteosRepository.save({ cantidad_grupos: n, snapshot });

    return this.gruposRepository.find({
      where: { id_grupo: In(groupIds) },
      relations: { equipos: true },
      order: { id_grupo: 'ASC' },
    });
  }

  async findAll() {
    const sorteos = await this.sorteosRepository.find({
      order: { id_sorteo: 'ASC' },
    });

    // Enriquecer en caso de snapshots antiguos (que guardaban solo IDs)
    const allSnapshotGrupos = sorteos.flatMap((s) =>
      Array.isArray(s.snapshot?.grupos) ? s.snapshot.grupos : [],
    );

    const groupIds = Array.from(
      new Set(
        allSnapshotGrupos
          .map((g) => Number(g?.id_grupo))
          .filter((id) => Number.isInteger(id)),
      ),
    );

    const equipoIds = Array.from(
      new Set(
        allSnapshotGrupos
          .flatMap((g) => (Array.isArray(g?.equipos) ? g.equipos : []))
          .map((x) => Number(x))
          .filter((id) => Number.isInteger(id)),
      ),
    );

    const [grupos, equipos] = await Promise.all([
      groupIds.length
        ? this.gruposRepository.find({ where: { id_grupo: In(groupIds) } })
        : Promise.resolve([] as Grupo[]),
      equipoIds.length
        ? this.equiposRepository.find({ where: { id_equipo: In(equipoIds) } })
        : Promise.resolve([] as Equipo[]),
    ]);

    const grupoById = new Map(grupos.map((g) => [g.id_grupo, g]));
    const equipoById = new Map(equipos.map((e) => [e.id_equipo, e]));

    return sorteos.map((s) => {
      const rawGrupos = Array.isArray(s.snapshot?.grupos) ? s.snapshot.grupos : [];

      const gruposOut = rawGrupos.map((rg) => {
        const id_grupo = Number(rg?.id_grupo);
        const grupo = grupoById.get(id_grupo);

        const rawEquipos = Array.isArray(rg?.equipos) ? rg.equipos : [];
        const equiposOut = rawEquipos
          .map((re) => {
            if (typeof re === 'number' || typeof re === 'string') {
              const equipo = equipoById.get(Number(re));
              if (!equipo) return null;
              return {
                id_equipo: equipo.id_equipo,
                nombre_pais: equipo.nombre_pais,
                codigo_fifa: equipo.codigo_fifa,
                ranking_fifa: equipo.ranking_fifa,
              };
            }

            return {
              id_equipo: Number(re?.id_equipo),
              nombre_pais: re?.nombre_pais,
              codigo_fifa: re?.codigo_fifa,
              ranking_fifa: Number(re?.ranking_fifa),
            };
          })
          .filter(Boolean);

        return {
          id_grupo,
          nombre: rg?.nombre ?? grupo?.nombre ?? null,
          descripcion: rg?.descripcion ?? grupo?.descripcion ?? null,
          equipos: equiposOut,
        };
      });

      return {
        id_sorteo: s.id_sorteo,
        fecha_sorteo: this.toFechaSorteo(s.createdAt),
        grupos: gruposOut,
      };
    });
  }
}
