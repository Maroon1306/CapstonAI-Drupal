import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { PRICES_TABLE_NAME } from './1753817439009-prices-products';
import { SUBSCRIPTIONS_TABLE_NAME } from './1754601249390-subscriptions';
import { PAYMENTS_INTENT_TABLE_NAME } from './1754601983057-payments-intent';

export const LICENSES_TABLE_NAME = 'licenses';

export enum LicenseStatus {
  free = 'free',
  activated = 'activated',
  expired = 'expired',
}

export class Licenses1754602272430 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: LICENSES_TABLE_NAME,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'key',
            type: 'varchar',
            length: '255',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enumName: 'LicenseStatus',
            enum: [
              LicenseStatus.free,
              LicenseStatus.activated,
              LicenseStatus.expired,
            ],
            isNullable: false,
            default: `'free'`,
          },
          {
            name: 'activated_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'price_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'subscription_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'payment_intent_id',
            type: 'uuid',
            isNullable: true,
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
          {
            columnNames: ['subscription_id'],
            referencedTableName: SUBSCRIPTIONS_TABLE_NAME,
            referencedColumnNames: ['id'],
          },
          {
            columnNames: ['payment_intent_id'],
            referencedTableName: PAYMENTS_INTENT_TABLE_NAME,
            referencedColumnNames: ['id'],
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(LICENSES_TABLE_NAME);
  }
}
