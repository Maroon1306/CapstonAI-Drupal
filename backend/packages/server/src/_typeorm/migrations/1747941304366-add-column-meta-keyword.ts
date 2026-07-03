import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { META_KEYWORD_TABLE_NAME } from './1743283715892-meta-keyword';

export class AddColumnMetaKeyword1747941304366 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      META_KEYWORD_TABLE_NAME,
      new TableColumn({
        name: 'url_page',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(META_KEYWORD_TABLE_NAME, 'url_page');
  }
}
