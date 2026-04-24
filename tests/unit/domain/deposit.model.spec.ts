import { Decimal } from "decimal.js";
import { Deposit } from "../../../src/modules/time-deposits/domain/models/deposit.model";
import { PlanType } from "../../../src/modules/time-deposits/domain/models/plan.enum";

describe("Deposit", () => {
  it("fromEntity maps fields and defaults missing withdrawals", () => {
    const d = Deposit.fromEntity({
      id: 5,
      planType: PlanType.PREMIUM,
      balance: new Decimal("2500"),
      days: 90,
    });
    expect(d.id).toBe(5);
    expect(d.planType).toBe(PlanType.PREMIUM);
    expect(d.withdrawals).toEqual([]);
  });

  it("fromEntity keeps withdrawals when present", () => {
    const w = { id: 1, timeDepositId: 5, amount: new Decimal("10"), date: new Date() };
    const d = Deposit.fromEntity({
      id: 5,
      planType: PlanType.BASIC,
      balance: new Decimal("100"),
      days: 10,
      withdrawals: [w],
    });
    expect(d.withdrawals).toHaveLength(1);
  });

  it("toEntity includes id, plan, balance, days, withdrawals", () => {
    const dep = new Deposit(2, PlanType.STUDENT, new Decimal("50"), 20, []);
    const e = dep.toEntity();
    expect(e).toMatchObject({
      id: 2,
      planType: PlanType.STUDENT,
      days: 20,
    });
    expect(e.balance instanceof Decimal).toBe(true);
    expect(e.withdrawals).toEqual([]);
  });
});
