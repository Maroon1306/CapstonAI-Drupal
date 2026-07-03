import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export const META_KEYWORD_TABLE_NAME = 'meta_keyword';

export class MetaKeyword1743283715892 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: META_KEYWORD_TABLE_NAME,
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
            name: 'old_keyword',
            type: 'text',
            isNullable: true,
            isUnique: false,
          },
          {
            name: 'new_keyword',
            type: 'text',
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
    await queryRunner.dropTable(META_KEYWORD_TABLE_NAME);
  }
}
