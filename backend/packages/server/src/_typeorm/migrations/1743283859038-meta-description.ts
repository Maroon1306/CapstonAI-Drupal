import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export const META_DESCRIPTION_TABLE_NAME = 'meta_description';

export class MetaDescription1743283859038 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: META_DESCRIPTION_TABLE_NAME,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'id_page',
            type: 'bigint',
            isNullable: false,
            isUnique: false,
          },
          {
            name: 'old_description',
            type: 'varchar',
            length: '255',
            isNullable: true,
            isUnique: false,
          },
          {
            name: 'new_description',
            type: 'varchar',
            length: '255',
            isNullable: false,
            isUnique: false,
          },
          {
            name: 'id_customer',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            isNullable: false,
            default: 'NOW()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            isNullable: false,
            default: 'NOW()',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['id_customer'],
            referencedColumnNames: ['id'],
            referencedTableName: CUSTOMERS_TABLE_NAME,
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(META_DESCRIPTION_TABLE_NAME);
  }
}
