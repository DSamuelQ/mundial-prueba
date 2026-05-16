import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Sorteo {
  @PrimaryGeneratedColumn()
  id_sorteo: number;

  @Column('int')
  cantidad_grupos: number;

  @Column({ type: 'json' })
  snapshot: any;

  @CreateDateColumn()
  createdAt: Date;
}
