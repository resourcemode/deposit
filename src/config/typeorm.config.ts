import { join } from "path";
import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { ConfigService } from "@nestjs/config";

/**
 * When true, TypeORM may alter the database schema to match entities.
 * Only allowed when NODE_ENV=development and DATABASE_SYNC=true.
 */
export function useSynchronizeFromEnv(): boolean {
  if (process.env.DATABASE_SYNC !== "true") {
    return false;
  }
  return process.env.NODE_ENV === "development";
}

function parsePort(
  fromProcess: string | undefined,
  fromConfig: string | number | undefined,
  fallback: number,
): number {
  if (fromProcess !== undefined && fromProcess !== "") {
    const n = Number.parseInt(fromProcess, 10);
    if (!Number.isNaN(n)) {
      return n;
    }
  }
  if (fromConfig !== undefined && fromConfig !== "") {
    const n = Number.parseInt(String(fromConfig), 10);
    if (!Number.isNaN(n)) {
      return n;
    }
  }
  return fallback;
}

/**
 * TypeORM options shared by the Nest app (see AppModule). CLI migrations use
 * src/data-source.ts, which should stay aligned with this configuration.
 */
export function buildTypeOrmModuleOptions(
  configService?: ConfigService,
): TypeOrmModuleOptions {
  const fromEnv = (key: string, def: string) =>
    (process.env[key] !== undefined && process.env[key] !== ""
      ? (process.env[key] as string)
      : configService
        ? String(configService.get(key, def))
        : def) as string;

  const host = fromEnv("DATABASE_HOST", "localhost");
  const port = parsePort(
    process.env.DATABASE_PORT,
    configService?.get("DATABASE_PORT", 5432) as string | number | undefined,
    5432,
  );
  const username = fromEnv("DATABASE_USERNAME", "postgres");
  const password = fromEnv("DATABASE_PASSWORD", "postgres");
  const database = fromEnv("DATABASE_NAME", "timedeposits");

  return {
    type: "postgres",
    host,
    port,
    username,
    password,
    database,
    entities: [join(__dirname, "..", "**", "*.entity.{ts,js}")],
    migrations: [join(__dirname, "..", "migrations", "*.{ts,js}")],
    migrationsTableName: "typeorm_migrations",
    synchronize: useSynchronizeFromEnv(),
    extra: { trustServerCertificate: true },
  };
}
