import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWaterReportTable1720000000000 implements MigrationInterface {
  name = 'CreateWaterReportTable1720000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "WATER_REPORT" (
        "id" SERIAL NOT NULL,
        "address" character varying NOT NULL,
        "description" text NOT NULL,
        "severity" character varying NOT NULL,
        "phone" character varying NOT NULL,
        "photo_url" character varying NOT NULL,
        "repair_photo_url" character varying,
        CONSTRAINT "PK_water_report_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "WATER_REPORT"`);
  }
}

//commit de prueba