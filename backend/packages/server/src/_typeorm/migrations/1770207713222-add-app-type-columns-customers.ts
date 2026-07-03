import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";
import { CUSTOMERS_TABLE_NAME } from "./1743281079737-customers";

export enum AppType {
    wordpress = 'wordpress',
    shopify = 'shopify',
}

export class AddAppTypeColumnsCustomers1770207713222 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TYPE "AppType" AS ENUM ('wordpress', 'shopify')
        `);

        await queryRunner.addColumn(
            CUSTOMERS_TABLE_NAME,
            new TableColumn({
                name: 'app_type',
                type: 'enum',
                enumName: 'AppType',
                isNullable: false,
                default: `'wordpress'`,
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn(CUSTOMERS_TABLE_NAME, 'app_type');

        await queryRunner.query(`
            DROP TYPE "AppType"
        `);
    }
}
