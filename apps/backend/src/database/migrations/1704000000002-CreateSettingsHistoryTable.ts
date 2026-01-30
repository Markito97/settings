import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateSettingsHistoryTable1704000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'settings_history',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'setting_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'previous_value',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'new_value',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'changed_by',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'changed_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Create foreign key
    await queryRunner.createForeignKey(
      'settings_history',
      new TableForeignKey({
        columnNames: ['setting_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'settings',
        onDelete: 'CASCADE',
      }),
    );

    // Create index on (setting_id, changed_at)
    await queryRunner.createIndex(
      'settings_history',
      new TableIndex({
        name: 'idx_history_setting',
        columnNames: ['setting_id', 'changed_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('settings_history');
    const foreignKey = table.foreignKeys.find(fk => fk.columnNames.indexOf('setting_id') !== -1);
    await queryRunner.dropForeignKey('settings_history', foreignKey);
    await queryRunner.dropIndex('settings_history', 'idx_history_setting');
    await queryRunner.dropTable('settings_history');
  }
}
