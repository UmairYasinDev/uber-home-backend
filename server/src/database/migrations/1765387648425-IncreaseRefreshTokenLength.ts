import { MigrationInterface, QueryRunner } from 'typeorm';

export class IncreaseRefreshTokenLength1765387648425 implements MigrationInterface {
  name = 'IncreaseRefreshTokenLength1765387648425';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_refresh_token_hash"`);
    await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP COLUMN "token"`);
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ADD "token" text NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_refresh_token_hash" ON "refresh_tokens" ("token")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_refresh_token_hash"`);
    await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP COLUMN "token"`);
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ADD "token" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_refresh_token_hash" ON "refresh_tokens" ("token")`,
    );
  }
}
