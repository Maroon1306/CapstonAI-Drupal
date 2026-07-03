import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';
import { META_DESCRIPTION_TABLE_NAME } from './1743283859038-meta-description';

export class AddColumnMetaDescription1747940842813
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      META_DESCRIPTION_TABLE_NAME,
      new TableColumn({
        name: 'url_page',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn(META_DESCRIPTION_TABLE_NAME, 'url_page');
  }
}
