import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1778897111540 implements MigrationInterface {
    name = 'InitialMigration1778897111540'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "sorteo" ("id_sorteo" SERIAL NOT NULL, "cantidad_grupos" integer NOT NULL, "snapshot" json NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_24c05f43941889e39430fe0ed9d" PRIMARY KEY ("id_sorteo"))`);
        await queryRunner.query(`CREATE TABLE "equipos" ("id_equipo" SERIAL NOT NULL, "nombre_pais" character varying(75) NOT NULL, "codigo_fifa" character varying(3) NOT NULL, "ranking_fifa" integer NOT NULL, "director_tecnico" character varying(125) NOT NULL, "cant_jugadores" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updateAt" TIMESTAMP NOT NULL DEFAULT now(), "id_grupo" integer, CONSTRAINT "UQ_c47d6f56d518a428d7751395959" UNIQUE ("nombre_pais"), CONSTRAINT "PK_71890d6fa4b6ac94ef668650ac2" PRIMARY KEY ("id_equipo"))`);
        await queryRunner.query(`CREATE TABLE "grupos" ("id_grupo" SERIAL NOT NULL, "nombre" character varying(50) NOT NULL, "descripcion" character varying(175), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updateAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_9a5da7aad7bec931a333f80fafd" UNIQUE ("nombre"), CONSTRAINT "PK_e76d6dc78127fb54c1922c120f5" PRIMARY KEY ("id_grupo"))`);
        await queryRunner.query(`ALTER TABLE "equipos" ADD CONSTRAINT "FK_edb8224c7d9d7b1bf856f4f4ea8" FOREIGN KEY ("id_grupo") REFERENCES "grupos"("id_grupo") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "equipos" DROP CONSTRAINT "FK_edb8224c7d9d7b1bf856f4f4ea8"`);
        await queryRunner.query(`DROP TABLE "grupos"`);
        await queryRunner.query(`DROP TABLE "equipos"`);
        await queryRunner.query(`DROP TABLE "sorteo"`);
    }

}
