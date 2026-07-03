import { MigrationInterface, QueryRunner, Table } from "typeorm";
import { LICENSES_TABLE_NAME } from "./1754602272430-licenses";

export const TOKEN_HISTORY_TABLE_NAME = 'token_history';

export class TokensHistory1766145790589 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: TOKEN_HISTORY_TABLE_NAME,
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'uuid',
                    },
                    {
                        name: 'consumed_title',
                        type: 'float',
                        isNullable: false,
                        default: 0,
                    },
                    {
                        name: 'consumed_description',
                        type: 'float',
                        isNullable: false,
                        default: 0,
                    },
                    {
                        name: 'consumed_keywords',
                        type: 'float',
                        isNullable: false,
                        default: 0,
                    },
                    {
                        name: 'consumed_alt',
                        type: 'float',
                        isNullable: false,
                        default: 0,
                    },
                    {
                        name: 'consumed_webp',
                        type: 'float',
                        isNullable: false,
                        default: 0,
                    },
                    {
                        name: 'license_id',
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
                        columnNames: ['license_id'],
                        referencedTableName: LICENSES_TABLE_NAME,
                        referencedColumnNames: ['id'],
                        onDelete: 'CASCADE',
                    },
                ],
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable(TOKEN_HISTORY_TABLE_NAME);
    }
}
