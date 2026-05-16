import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Equipo } from '../../equipos/entities/equipo.entity';

@Entity('grupos')
export class Grupo {
  @PrimaryGeneratedColumn()
  id_grupo: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 175, nullable: true })
  descripcion?: string;

  @OneToMany(() => Equipo, (equipo) => equipo.grupo)
  equipos: Equipo[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updateAt!: Date;
}
