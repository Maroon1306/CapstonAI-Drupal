import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export class AddColumnsCustomers1754942601550 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(CUSTOMERS_TABLE_NAME, [
      new TableColumn({
        name: 'tokens_title',
        type: 'int',
        isNullable: false,
        default: `0`,
      }),
      new TableColumn({
        name: 'tokens_description',
        type: 'int',
        isNullable: false,
        default: `0`,
      }),
      new TableColumn({
        name: 'tokens_keyword',
        type: 'int',
        isNullable: false,
        default: `0`,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumns(CUSTOMERS_TABLE_NAME, [
      'tokens_title',
      'tokens_description',
      'tokens_keyword',
    ]);
  }
}
