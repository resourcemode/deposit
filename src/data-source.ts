import "dotenv/config";
import { join } from "path";
import { DataSource } from "typeorm";
import { TimeDepositEntity } from "./modules/time-deposits/domain/entities/time-deposit.entity";
import { Withdrawal } from "./modules/time-deposits/domain/entities/withdrawal.entity";

function parsePort(value: string | undefined, fallback: number): number {
  if (value === undefined || value === "") {
    return fallback;
  }
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
}

export default new DataSource({
  type: "postgres",
  host: process.env.DATABASE_HOST || "localhost",
  port: parsePort(process.env.DATABASE_PORT, 5432),
  username: process.env.DATABASE_USERNAME || "postgres",
  password: process.env.DATABASE_PASSWORD || "postgres",
  database: process.env.DATABASE_NAME || "timedeposits",
  entities: [TimeDepositEntity, Withdrawal],
  migrations: [join(__dirname, "migrations", "*{.ts,.js}")],
  migrationsTableName: "typeorm_migrations",
  synchronize: false,
  extra: { trustServerCertificate: true },
});
