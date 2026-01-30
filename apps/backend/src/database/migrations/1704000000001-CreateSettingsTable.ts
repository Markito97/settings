import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateSettingsTable1704000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'settings',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'key',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'environment',
            type: 'enum',
            enum: ['development', 'production'],
            isNullable: false,
          },
          {
            name: 'value',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'is_public',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Create unique constraint on (key, environment)
    await queryRunner.query(
      `ALTER TABLE "settings" ADD CONSTRAINT "UQ_settings_key_environment" UNIQUE ("key", "environment")`,
    );

    // Create index on (key, environment)
    await queryRunner.createIndex(
      'settings',
      new TableIndex({
        name: 'idx_settings_key_env',
        columnNames: ['key', 'environment'],
      }),
    );

    // Create partial index for public settings
    await queryRunner.query(
      `CREATE INDEX "idx_settings_public" ON "settings" ("is_public") WHERE "is_public" = true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_settings_public"`);
    await queryRunner.dropIndex('settings', 'idx_settings_key_env');
    await queryRunner.query(`ALTER TABLE "settings" DROP CONSTRAINT "UQ_settings_key_environment"`);
    await queryRunner.dropTable('settings');
  }
}
