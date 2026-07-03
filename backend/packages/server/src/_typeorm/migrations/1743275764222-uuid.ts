import { MigrationInterface, QueryRunner } from 'typeorm';

export class Uuid1743275764222 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  }

  public async down(): Promise<void> {
    //Nothing to do here
  }
}
