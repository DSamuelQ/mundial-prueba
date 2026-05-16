import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Equipo } from '../equipos/entities/equipo.entity';
import { Grupo } from '../grupos/entities/grupo.entity';
import { Sorteo } from './sorteo.entity';
import { SorteosController } from './sorteos.controller';
import { SorteosService } from './sorteos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sorteo, Grupo, Equipo])],
  controllers: [SorteosController],
  providers: [SorteosService],
})
export class SorteosModule {}
