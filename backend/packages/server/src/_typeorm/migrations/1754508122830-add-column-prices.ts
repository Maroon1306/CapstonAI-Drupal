import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { PRICES_TABLE_NAME } from './1753817439009-prices-products';

export class AddColumnPrices1754508122830 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      PRICES_TABLE_NAME,
      new TableColumn({
        name: 'payment_link_url',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(PRICES_TABLE_NAME, 'payment_link_url');
  }
}
