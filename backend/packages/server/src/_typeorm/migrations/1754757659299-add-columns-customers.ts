import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';
import { CUSTOMERS_TABLE_NAME } from './1743281079737-customers';
import { LICENSES_TABLE_NAME } from './1754602272430-licenses';

export class AddColumnsCustomers1754757659299 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(CUSTOMERS_TABLE_NAME, [
      new TableColumn({
        name: 'tokens',
        type: 'int',
        isNullable: false,
        default: `0`,
      }),

      new TableColumn({
        name: 'license_id',
        type: 'uuid',
        isNullable: true,
      }),
    ]);

    await queryRunner.createForeignKey(
      CUSTOMERS_TABLE_NAME,
      new TableForeignKey({
        columnNames: ['license_id'],
        referencedTableName: LICENSES_TABLE_NAME,
        referencedColumnNames: ['id'],
        name: `fk_${CUSTOMERS_TABLE_NAME}_license_id`,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey(
      CUSTOMERS_TABLE_NAME,
      `fk_${CUSTOMERS_TABLE_NAME}_license_id`,
    );

    await queryRunner.dropColumns(CUSTOMERS_TABLE_NAME, [
      'tokens',
      'license_id',
    ]);
  }
}
