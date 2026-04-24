import { ConfigService } from "@nestjs/config";
import { PostgresConnectionOptions } from "typeorm/driver/postgres/PostgresConnectionOptions";
import {
  useSynchronizeFromEnv,
  buildTypeOrmModuleOptions,
} from "../../../src/config/typeorm.config";

function asPg(
  o: ReturnType<typeof buildTypeOrmModuleOptions>,
): PostgresConnectionOptions {
  return o as PostgresConnectionOptions;
}

describe("typeorm.config", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe("useSynchronizeFromEnv", () => {
    it("returns false when DATABASE_SYNC is not true", () => {
      process.env.DATABASE_SYNC = "false";
      process.env.NODE_ENV = "development";
      expect(useSynchronizeFromEnv()).toBe(false);
    });

    it("returns false when NODE_ENV is not development", () => {
      process.env.DATABASE_SYNC = "true";
      process.env.NODE_ENV = "test";
      expect(useSynchronizeFromEnv()).toBe(false);
    });

    it("returns true when DATABASE_SYNC is true and NODE_ENV is development", () => {
      process.env.DATABASE_SYNC = "true";
      process.env.NODE_ENV = "development";
      expect(useSynchronizeFromEnv()).toBe(true);
    });
  });

  describe("buildTypeOrmModuleOptions", () => {
    it("merges process.env over ConfigService defaults", () => {
      process.env.DATABASE_HOST = "db.example.com";
      process.env.DATABASE_PORT = "5433";
      process.env.DATABASE_USERNAME = "u";
      process.env.DATABASE_PASSWORD = "p";
      process.env.DATABASE_NAME = "appdb";
      const configService = {
        get: jest.fn().mockReturnValue("should-not-win"),
      } as unknown as ConfigService;

      const o = asPg(buildTypeOrmModuleOptions(configService));
      expect(o.type).toBe("postgres");
      expect(o.host).toBe("db.example.com");
      expect(o.port).toBe(5433);
      expect(o.username).toBe("u");
      expect(o.password).toBe("p");
      expect(o.database).toBe("appdb");
      expect(o.migrationsTableName).toBe("typeorm_migrations");
    });

    it("uses ConfigService when env vars are not set", () => {
      delete process.env.DATABASE_HOST;
      delete process.env.DATABASE_PORT;
      const configService = {
        get: (key: string, def: unknown) => {
          const map: Record<string, unknown> = {
            DATABASE_HOST: "cf-host",
            DATABASE_PORT: 5555,
            DATABASE_USERNAME: "cf-user",
            DATABASE_PASSWORD: "cf-pass",
            DATABASE_NAME: "cf-db",
          };
          return map[key] !== undefined ? map[key] : def;
        },
      } as ConfigService;

      const o = asPg(buildTypeOrmModuleOptions(configService));
      expect(o.host).toBe("cf-host");
      expect(o.port).toBe(5555);
    });

    it("falls back for invalid DATABASE_PORT in env to ConfigService value", () => {
      process.env.DATABASE_PORT = "not-a-number";
      const configService = {
        get: (key: string, def: unknown) => (key === "DATABASE_PORT" ? 5432 : def),
      } as ConfigService;

      const o = asPg(buildTypeOrmModuleOptions(configService));
      expect(o.port).toBe(5432);
    });

    it("uses defaults when no env and no configService for optional fields", () => {
      const o = asPg(buildTypeOrmModuleOptions());
      expect(o.host).toBe("localhost");
      expect(o.port).toBe(5432);
      expect(o.username).toBe("postgres");
    });
  });
});
