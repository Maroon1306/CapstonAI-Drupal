import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';

export class AddColumnCustomers1748299269207 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      CUSTOMERS_TABLE_NAME,
      new TableColumn({
        name: 'blocked_by_admin',
        type: 'boolean',
        isNullable: false,
        default: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(CUSTOMERS_TABLE_NAME, 'blocked_by_admin');
  }
}
