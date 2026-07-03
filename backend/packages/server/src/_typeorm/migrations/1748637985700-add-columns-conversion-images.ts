import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { CONVERSION_IMAGE_TABLE_NAME } from './1743284257884-conversion-image';

export class AddColumnsConversionImages1748637985700
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns(CONVERSION_IMAGE_TABLE_NAME, [
      new TableColumn({
        name: 'original_size',
        type: 'float',
        isNullable: true,
      }),

      new TableColumn({
        name: 'compressed_size',
        type: 'float',
        isNullable: true,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumns(CONVERSION_IMAGE_TABLE_NAME, [
      'original_size',
      'compressed_size',
    ]);
  }
}
