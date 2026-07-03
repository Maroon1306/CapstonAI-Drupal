import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export class AddColumnsCustomers1746643255942 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(CUSTOMERS_TABLE_NAME, [
      new TableColumn({
        name: 'website',
        type: 'text',
        isNullable: false,
        default: `''`,
      }),

      new TableColumn({
        name: 'site_description',
        type: 'varchar',
        length: '250',
        isNullable: true,
      }),

      new TableColumn({
        name: 'is_freemium',
        type: 'boolean',
        isNullable: false,
        default: `true`,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumns(CUSTOMERS_TABLE_NAME, [
      'website',
      'site_description',
      'is_freemium',
    ]);
  }
}
