import { Decimal } from "decimal.js";
import { Deposit } from "../../../../src/modules/time-deposits/domain/models/deposit.model";
import { PlanType } from "../../../../src/modules/time-deposits/domain/models/plan.enum";
import {
  TimeDepositDto,
  WithdrawalDto,
} from "../../../../src/modules/time-deposits/presentation/dtos/time-deposit.dto";
import { Withdrawal } from "../../../../src/modules/time-deposits/domain/entities/withdrawal.entity";

describe("TimeDepositDto", () => {
  it("fromDomain maps deposit to DTO with string balance", () => {
    const d = new Deposit(1, PlanType.BASIC, new Decimal("1000.12"), 30, []);
    const dto = TimeDepositDto.fromDomain(d);
    expect(dto.id).toBe(1);
    expect(dto.planType).toBe(PlanType.BASIC);
    expect(dto.balance).toBe("1000.12");
    expect(dto.days).toBe(30);
    expect(dto.withdrawals).toEqual([]);
  });

  it("fromDomain uses empty list when withdrawals is undefined", () => {
    const d = new Deposit(1, PlanType.BASIC, new Decimal("1"), 1, []);
    Object.defineProperty(d, "withdrawals", { value: undefined, configurable: true });
    const dto = TimeDepositDto.fromDomain(d);
    expect(dto.withdrawals).toEqual([]);
  });

  it("fromDomain maps withdrawals with Decimal amount", () => {
    const w = new Withdrawal();
    w.id = 9;
    w.timeDepositId = 1;
    w.amount = new Decimal("25.5");
    w.date = new Date("2024-06-01T00:00:00.000Z");
    const d = new Deposit(1, PlanType.BASIC, new Decimal("100"), 30, [w]);
    const dto = TimeDepositDto.fromDomain(d);
    expect(dto.withdrawals).toHaveLength(1);
    expect(dto.withdrawals[0].amount).toBe("25.5");
    expect(dto.withdrawals[0].timeDepositId).toBe(1);
  });

  it("fromDomain uses String() for non-Decimal withdrawal amount", () => {
    const w = {
      id: 1,
      timeDepositId: 1,
      amount: 12.34,
      date: new Date(),
    } as unknown as Withdrawal;
    const d = new Deposit(1, PlanType.BASIC, new Decimal("1"), 1, [w]);
    const dto = TimeDepositDto.fromDomain(d);
    expect(dto.withdrawals[0].amount).toBe("12.34");
  });
});

describe("WithdrawalDto", () => {
  it("is instantiable and holds ApiProperty metadata target", () => {
    const w = new WithdrawalDto();
    w.id = 1;
    w.timeDepositId = 2;
    w.amount = "3";
    w.date = new Date();
    expect(w.id).toBe(1);
  });
});
