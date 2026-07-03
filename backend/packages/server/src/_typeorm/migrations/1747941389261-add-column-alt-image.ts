import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { ALT_IMAGE_TABLE_NAME } from './1743284113336-alt-image';

export class AddColumnAltImage1747941389261 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      ALT_IMAGE_TABLE_NAME,
      new TableColumn({
        name: 'url_page',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(ALT_IMAGE_TABLE_NAME, 'url_page');
  }
}
