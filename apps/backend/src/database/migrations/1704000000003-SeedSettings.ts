import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedSettings1704000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable uuid extension if not exists
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Seed development settings
    await queryRunner.query(`
      INSERT INTO settings (key, environment, value, is_public, created_at, updated_at)
      VALUES
        ('api_url', 'development', '"http://localhost:3001"', true, now(), now()),
        ('database_url', 'development', '"postgresql://localhost:5432/dev_db"', false, now(), now()),
        ('max_connections', 'development', '100', true, now(), now()),
        ('debug_mode', 'development', 'true', true, now(), now()),
        ('api_key', 'development', '"dev-secret-key-12345"', false, now(), now())
    `);

    // Seed production settings
    await queryRunner.query(`
      INSERT INTO settings (key, environment, value, is_public, created_at, updated_at)
      VALUES
        ('api_url', 'production', '"https://api.production.com"', true, now(), now()),
        ('database_url', 'production', '"postgresql://prod-server:5432/prod_db"', false, now(), now()),
        ('max_connections', 'production', '500', true, now(), now()),
        ('debug_mode', 'production', 'false', true, now(), now()),
        ('api_key', 'production', '"prod-secret-key-67890"', false, now(), now())
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM settings WHERE key IN ('api_url', 'database_url', 'max_connections', 'debug_mode', 'api_key')`);
  }
}
