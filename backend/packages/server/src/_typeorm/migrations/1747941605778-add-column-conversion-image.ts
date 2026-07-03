import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { CONVERSION_IMAGE_TABLE_NAME } from './1743284257884-conversion-image';

export class AddColumnConversionImage1747941605778
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      CONVERSION_IMAGE_TABLE_NAME,
      new TableColumn({
        name: 'url_page',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(CONVERSION_IMAGE_TABLE_NAME, 'url_page');
  }
}
