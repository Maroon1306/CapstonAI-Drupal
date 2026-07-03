import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export const CONVERSION_IMAGE_TABLE_NAME = 'conversion_image';

export class ConversionImage1743284257884 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: CONVERSION_IMAGE_TABLE_NAME,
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
            name: 'id_image',
            type: 'bigint',
            isNullable: false,
            isUnique: false,
          },
          {
            name: 'old_path',
            type: 'varchar',
            length: '255',
            isNullable: true,
            isUnique: false,
          },
          {
            name: 'new_path',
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
    await queryRunner.dropTable(CONVERSION_IMAGE_TABLE_NAME);
  }
}
