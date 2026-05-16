import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { DataSource } from 'typeorm';
import { Equipo } from './equipos/entities/equipo.entity';
import { Grupo } from './grupos/entities/grupo.entity';
import { Sorteo } from './sorteos/sorteo.entity';

const databaseUrl = process.env.DATABASE_URL;

const AppDataSource = new DataSource(
  databaseUrl
    ? {
        type: 'postgres',
        url: databaseUrl,
        ssl: { rejectUnauthorized: false },
        entities: ['dist/**/*.entity.js'],
        migrations: ['dist/migrations/*.js'],
      }
    : {
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 5432),
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'mundial',
        entities: ['dist/**/*.entity.js'],
        migrations: ['dist/migrations/*.js'],
      },
);

export default AppDataSource;