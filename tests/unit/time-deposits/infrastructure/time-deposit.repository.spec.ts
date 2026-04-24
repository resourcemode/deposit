import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Decimal } from "decimal.js";
import { TimeDepositEntity } from "../../../../src/modules/time-deposits/domain/entities/time-deposit.entity";
import { TimeDepositRepository } from "../../../../src/modules/time-deposits/infrastructure/repositories/time-deposit.repository";
import { PlanType } from "../../../../src/modules/time-deposits/domain/models/plan.enum";
import { Deposit } from "../../../../src/modules/time-deposits/domain/models/deposit.model";

describe("TimeDepositRepository", () => {
  let repository: TimeDepositRepository;
  let orm: jest.Mocked<Repository<TimeDepositEntity>>;

  const entity = (
    id: number,
    planType: string,
    balance: Decimal,
    days: number,
  ): TimeDepositEntity =>
    ({
      id,
      planType,
      balance,
      days,
      withdrawals: [],
    }) as TimeDepositEntity;

  beforeEach(async () => {
    orm = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((x) => x),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<TimeDepositEntity>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimeDepositRepository,
        { provide: getRepositoryToken(TimeDepositEntity), useValue: orm },
      ],
    }).compile();

    repository = module.get<TimeDepositRepository>(TimeDepositRepository);
  });

  it("findAll maps entities to Deposit and loads withdrawals relation", async () => {
    orm.find.mockResolvedValue([entity(1, PlanType.PREMIUM, new Decimal("2000"), 60)]);

    const out = await repository.findAll();
    expect(orm.find).toHaveBeenCalledWith({ relations: ["withdrawals"] });
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe(1);
    expect(out[0].planType).toBe(PlanType.PREMIUM);
    expect(out[0].balance.equals(new Decimal("2000"))).toBe(true);
  });

  it("findById returns null when no row", async () => {
    orm.findOne.mockResolvedValue(null);
    const out = await repository.findById(99);
    expect(out).toBeNull();
  });

  it("findById returns Deposit when row exists", async () => {
    orm.findOne.mockResolvedValue(entity(2, PlanType.BASIC, new Decimal("100"), 10));
    const out = await repository.findById(2);
    expect(orm.findOne).toHaveBeenCalledWith({
      where: { id: 2 },
      relations: ["withdrawals"],
    });
    expect(out?.id).toBe(2);
  });

  it("save persists via ORM and maps back to Deposit", async () => {
    const toSave = new Deposit(3, PlanType.BASIC, new Decimal("50"), 5, []);
    const savedEntity = entity(3, PlanType.BASIC, new Decimal("50"), 5);
    orm.save.mockResolvedValue(savedEntity as TimeDepositEntity);

    const out = await repository.save(toSave);
    expect(orm.create).toHaveBeenCalled();
    expect(orm.save).toHaveBeenCalled();
    expect(out.id).toBe(3);
  });

  it("saveMany saves all and maps entities to deposits", async () => {
    (orm.save as unknown as jest.Mock).mockImplementation((arg: unknown) =>
      Promise.resolve(arg),
    );

    const out = await repository.saveMany([
      new Deposit(1, PlanType.BASIC, new Decimal("1"), 31, []),
      new Deposit(2, PlanType.BASIC, new Decimal("2"), 32, []),
    ]);
    expect(orm.save).toHaveBeenCalled();
    expect(out).toHaveLength(2);
  });

  it("updateAll recalculates via calculator and saveMany", async () => {
    orm.find.mockResolvedValue([entity(1, PlanType.BASIC, new Decimal("1000"), 31)]);
    (orm.save as unknown as jest.Mock).mockImplementation((input: unknown) => {
      const list = Array.isArray(input) ? input : [input];
      return Promise.resolve(list);
    });

    const out = await repository.updateAll();
    expect(orm.find).toHaveBeenCalled();
    expect(orm.save).toHaveBeenCalled();
    expect(out).toHaveLength(1);
    // Interest applied for BASIC > 30 days
    expect(out[0].balance.greaterThan(new Decimal("1000"))).toBe(true);
  });
});
