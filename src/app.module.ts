import { Logger, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { PostgresConnectionOptions } from "typeorm/driver/postgres/PostgresConnectionOptions";
import { TimeDepositsModule } from "./modules/time-deposits/time-deposits.module";
import { buildTypeOrmModuleOptions } from "./config/typeorm.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const options = buildTypeOrmModuleOptions(configService);
        const pg = options as PostgresConnectionOptions;
        const logger = new Logger("TypeOrmModule");
        logger.log(
          `Connecting to database at ${String(pg.host)}:${String(pg.port)} (synchronize=${String(options.synchronize)})`,
        );
        return options;
      },
      inject: [ConfigService],
    }),
    TimeDepositsModule,
  ],
})
export class AppModule {}
