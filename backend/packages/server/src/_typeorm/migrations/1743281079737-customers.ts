import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export const CUSTOMERS_TABLE_NAME = 'customers';

export enum CustomerType {
  active = 'active', // activé
  inactive = 'inactive', // désactivé
  uninstalled = 'uninstalled', // désinstallé
}

export class Customers1743281079737 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: CUSTOMERS_TABLE_NAME,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'status',
            type: 'enum',
            enumName: 'CustomerType',
            enum: [
              CustomerType.active,
              CustomerType.inactive,
              CustomerType.uninstalled,
            ],
            isNullable: false,
            default: `'inactive'`,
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
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(CUSTOMERS_TABLE_NAME);
  }
}
