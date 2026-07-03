import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export const ALT_IMAGE_TABLE_NAME = 'alt_image';

export class AltImage1743284113336 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: ALT_IMAGE_TABLE_NAME,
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
            name: 'old_alt_image',
            type: 'varchar',
            length: '255',
            isNullable: true,
            isUnique: false,
          },
          {
            name: 'new_alt_image',
            type: 'varchar',
            length: '255',
            isNullable: false,
            isUnique: false,
          },
          {
            name: 'image_url',
            type: 'text',
            isNullable: false,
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
    await queryRunner.dropTable(ALT_IMAGE_TABLE_NAME);
  }
}
