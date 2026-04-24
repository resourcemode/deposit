import { Module } from "@nestjs/common";
import { AppModule } from "./app.module";
import { CliCommandModule } from "./modules/time-deposits/infrastructure/seeder/command.module";

@Module({
  imports: [
    // AppModule registers Config + TypeORM + domain module; seeder is wired via CLI commands.
    AppModule,
    CliCommandModule,
  ],
})
export class CliModule {}
