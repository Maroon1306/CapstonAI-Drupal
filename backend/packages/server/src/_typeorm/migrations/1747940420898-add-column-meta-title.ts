import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { META_TITLE_TABLE_NAME } from './1743283393071-meta-title';

export class AddColumnMetaTitle1747940420898 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      META_TITLE_TABLE_NAME,
      new TableColumn({
        name: 'url_page',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(META_TITLE_TABLE_NAME, 'url_page');
  }
}
