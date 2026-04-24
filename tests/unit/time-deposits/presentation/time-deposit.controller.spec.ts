import { Test, TestingModule } from "@nestjs/testing";
import { TimeDepositController } from "../../../../src/modules/time-deposits/presentation/controllers/time-deposit.controller";
import { TimeDepositService } from "../../../../src/modules/time-deposits/application/services/time-deposit.service";
import { Deposit } from "../../../../src/modules/time-deposits/domain/models/deposit.model";
import { Decimal } from "decimal.js";
import { PlanType } from "../../../../src/modules/time-deposits/domain/models/plan.enum";

describe("TimeDepositController", () => {
  let controller: TimeDepositController;
  let service: TimeDepositService;

  const sampleDeposits = [new Deposit(1, PlanType.BASIC, new Decimal("1000"), 30, [])];

  beforeEach(async () => {
    const mockService: Partial<TimeDepositService> = {
      findAll: jest.fn().mockResolvedValue(sampleDeposits),
      updateAllBalances: jest.fn().mockResolvedValue(sampleDeposits),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TimeDepositController],
      providers: [{ provide: TimeDepositService, useValue: mockService }],
    }).compile();

    controller = module.get<TimeDepositController>(TimeDepositController);
    service = module.get<TimeDepositService>(TimeDepositService);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("findAll", () => {
    it("returns DTOs mapped from domain", async () => {
      const result = await controller.findAll();
      expect(service.findAll).toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
      expect(result[0].planType).toBe(PlanType.BASIC);
      expect(result[0].balance).toBe("1000");
      expect(result[0].days).toBe(30);
    });
  });

  describe("updateBalances", () => {
    it("returns DTOs after updateAllBalances", async () => {
      const result = await controller.updateBalances();
      expect(service.updateAllBalances).toHaveBeenCalled();
      expect(result[0].balance).toBe("1000");
    });
  });
});
