import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { PRICES_TABLE_NAME } from './1753817439009-prices-products';

export const PAYMENTS_INTENT_TABLE_NAME = 'payments_intent';

export class PaymentsIntent1754601983057 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: PAYMENTS_INTENT_TABLE_NAME,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'stripe_account_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'stripe_payment_intent_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'paid_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'is_refunded',
            type: 'boolean',
            isNullable: false,
            default: false,
          },
          {
            name: 'price_id',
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
            columnNames: ['price_id'],
            referencedTableName: PRICES_TABLE_NAME,
            referencedColumnNames: ['id'],
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(PAYMENTS_INTENT_TABLE_NAME);
  }
}
