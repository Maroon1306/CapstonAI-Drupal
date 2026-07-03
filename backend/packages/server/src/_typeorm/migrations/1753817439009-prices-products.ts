import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { PRODUCTS_TABLE_NAME } from './1751309978792-products-stripe';

export const PRICES_TABLE_NAME = 'prices';

export enum TypeProduct {
  one_time = 'one_time',
  recurring = 'recurring',
}

export class PricesProducts1753817439009 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: PRICES_TABLE_NAME,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'product_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'stripe_price_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'unit_amount',
            type: 'float',
            isNullable: false,
          },
          {
            name: 'token',
            type: 'float',
            isNullable: false,
          },
          {
            name: 'currency',
            type: 'varchar',
            length: '5',
            isNullable: false,
          },
          {
            name: 'type',
            type: 'enum',
            enumName: 'TypeProduct',
            enum: [TypeProduct.one_time, TypeProduct.recurring],
            isNullable: false,
            default: `'recurring'`,
          },
          {
            name: 'interval',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            isNullable: false,
            default: true,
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
            columnNames: ['product_id'],
            referencedTableName: PRODUCTS_TABLE_NAME,
            referencedColumnNames: ['id'],
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(PRICES_TABLE_NAME);
  }
}
