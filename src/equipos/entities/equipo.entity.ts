import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Grupo } from '../../grupos/entities/grupo.entity';

@Entity('equipos')
export class Equipo {
  @PrimaryGeneratedColumn()
  id_equipo: number;

  @Column({ type: 'varchar', length: 75, unique: true })
  nombre_pais: string;

  @Column({ type: 'varchar', length: 3 })
  codigo_fifa: string;

  @Column({ type: 'int' })
  ranking_fifa: number;

  @Column({ type: 'varchar', length: 125 })
  director_tecnico: string;

  @Column({ type: 'int' })
  cant_jugadores: number;

  // Cada equipo pertenece a un grupo (o aún no está asignado)
  @ManyToOne(() => Grupo, (grupo) => grupo.equipos, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'id_grupo' })
  grupo: Grupo | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updateAt!: Date;
}
