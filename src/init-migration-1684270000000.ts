import { MigrationInterface, QueryRunner } from "typeorm";

export class init1684270000000 implements MigrationInterface {
    name = 'init1684270000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "grupos" (
            "id_grupo" SERIAL PRIMARY KEY,
            "nombre" character varying(50) NOT NULL,
            "descripcion" character varying(175),
            "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
            "updateAt" TIMESTAMP NOT NULL DEFAULT now(),
            CONSTRAINT "UQ_grupos_nombre" UNIQUE ("nombre")
        )`);

        await queryRunner.query(`CREATE TABLE "equipos" (
            "id_equipo" SERIAL PRIMARY KEY,
            "nombre_pais" character varying(75) NOT NULL,
            "codigo_fifa" character varying(3) NOT NULL,
            "ranking_fifa" integer NOT NULL,
            "director_tecnico" character varying(125) NOT NULL,
            "cant_jugadores" integer NOT NULL,
            "id_grupo" integer,
            "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
            "updateAt" TIMESTAMP NOT NULL DEFAULT now(),
            CONSTRAINT "UQ_equipos_nombre_pais" UNIQUE ("nombre_pais"),
            CONSTRAINT "FK_equipos_grupo" FOREIGN KEY ("id_grupo") REFERENCES "grupos"("id_grupo") ON DELETE SET NULL
        )`);

        await queryRunner.query(`CREATE TABLE "sorteo" (
            "id_sorteo" SERIAL PRIMARY KEY,
            "cantidad_grupos" integer NOT NULL,
            "snapshot" json NOT NULL,
            "createdAt" TIMESTAMP NOT NULL DEFAULT now()
        )`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "sorteo"`);
        await queryRunner.query(`DROP TABLE "equipos"`);
        await queryRunner.query(`DROP TABLE "grupos"`);
    }
}
