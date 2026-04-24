import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1745606400000 implements MigrationInterface {
  name = "InitSchema1745606400000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "timeDeposits" (
                "id" SERIAL NOT NULL,
                "planType" character varying NOT NULL,
                "days" integer NOT NULL,
                "balance" numeric(20,6) NOT NULL,
                CONSTRAINT "PK_timeDeposits_id" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "withdrawals" (
                "id" SERIAL NOT NULL,
                "timeDepositId" integer NOT NULL,
                "amount" numeric(20,6) NOT NULL,
                "date" TIMESTAMP NOT NULL,
                CONSTRAINT "PK_withdrawals_id" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "withdrawals"
            ADD CONSTRAINT "FK_withdrawals_timeDeposits"
            FOREIGN KEY ("timeDepositId") REFERENCES "timeDeposits"("id")
            ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "withdrawals" DROP CONSTRAINT "FK_withdrawals_timeDeposits"`,
    );
    await queryRunner.query(`DROP TABLE "withdrawals"`);
    await queryRunner.query(`DROP TABLE "timeDeposits"`);
  }
}
