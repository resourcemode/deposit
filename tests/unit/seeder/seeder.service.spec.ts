import { Logger } from "@nestjs/common";
import { SeederService } from "../../../src/modules/time-deposits/infrastructure/seeder/seeder.service";
import { TimeDepositSeeder } from "../../../src/modules/time-deposits/infrastructure/seeder/time-deposit.seeder";

describe("SeederService", () => {
  it("delegates to TimeDepositSeeder and logs success", async () => {
    const seeder = { seed: jest.fn().mockResolvedValue(undefined) };
    const service = new SeederService(seeder as unknown as TimeDepositSeeder);
    await service.seed();
    expect(seeder.seed).toHaveBeenCalled();
  });

  it("rethrows if seeding fails", async () => {
    const err = new Error("db");
    const seeder = { seed: jest.fn().mockRejectedValue(err) };
    const service = new SeederService(seeder as unknown as TimeDepositSeeder);
    const log = jest.spyOn(Logger.prototype, "error").mockImplementation();
    await expect(service.seed()).rejects.toThrow("db");
    log.mockRestore();
  });
});
