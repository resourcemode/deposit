import { Decimal } from "decimal.js";
import { TimeDeposit } from "../../../src/modules/time-deposits/domain/models/time-deposit.model";
import { PlanType } from "../../../src/modules/time-deposits/domain/models/plan.enum";

describe("TimeDeposit", () => {
  it("stores balance as Decimal when given a number", () => {
    const t = new TimeDeposit(1, PlanType.BASIC, 100.5, 10);
    expect(t.balance instanceof Decimal).toBe(true);
    expect(t.balance.toString()).toBe("100.5");
  });

  it("preserves Decimal when passed in", () => {
    const d = new Decimal("99.99");
    const t = new TimeDeposit(1, PlanType.BASIC, d, 10);
    expect(t.balance).toBe(d);
  });

  it("getBalanceAsNumber returns numeric value", () => {
    const t = new TimeDeposit(1, PlanType.BASIC, "123.45", 5);
    expect(t.getBalanceAsNumber()).toBeCloseTo(123.45, 2);
  });

  it("getBalanceAsString returns two decimal places", () => {
    const t = new TimeDeposit(1, PlanType.BASIC, new Decimal("10.1"), 5);
    expect(t.getBalanceAsString()).toBe("10.10");
  });
});
