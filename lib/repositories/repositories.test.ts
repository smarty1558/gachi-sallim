import { describe, expect, it } from "vitest";
import { createCarTripsRepository } from "./carTripsRepository";
import { createExpensesRepository } from "./expensesRepository";
import { createMockChoreAssignmentsRepository, createMockChoresRepository } from "./mockRepositories";
import { createMembersRepository } from "./membersRepository";
import { toChore, toExpense } from "./supabaseMappers";
import type { SupabaseRestClient } from "./supabaseClient";

function createFakeClient(): SupabaseRestClient & { calls: unknown[] } {
  const calls: unknown[] = [];

  return {
    houseId: "house-1",
    calls,
    async select(table, options) {
      calls.push(["select", table, options]);
      return [] as never[];
    },
    async getOne(table, id, options) {
      calls.push(["getOne", table, id, options]);
      return null;
    },
    async insert(table, row, options) {
      calls.push(["insert", table, row, options]);
      return { id: "new-id", created_at: "2026-05-12T00:00:00.000Z", ...row } as never;
    },
    async patch(table, query, row, options) {
      calls.push(["patch", table, query, row, options]);
      return [{ id: "patched-id", created_at: "2026-05-12T00:00:00.000Z", ...row }] as never[];
    },
    async delete(table, query) {
      calls.push(["delete", table, query]);
    }
  };
}

function createConflictClient(): SupabaseRestClient & { calls: unknown[] } {
  const client = createFakeClient();
  client.patch = async (table, query, row, options) => {
    client.calls.push(["patch", table, query, row, options]);
    return [] as never[];
  };
  return client;
}

describe("Supabase repositories", () => {
  it("maps members to Supabase columns and scopes writes by house", async () => {
    const client = createFakeClient();
    const repository = createMembersRepository(client);

    await repository.create({
      name: "Mina",
      color: "#2563eb",
      accountBank: "Bank",
      accountNumber: "123",
      isActive: true
    });
    await repository.update("member-1", {
      name: "Mina Updated",
      color: "#16a34a",
      accountBank: "New Bank",
      accountNumber: "456",
      isActive: true
    });

    expect(client.calls[0]).toEqual([
      "insert",
      "house_members",
      {
        house_id: "house-1",
        name: "Mina",
        color: "#2563eb",
        account_bank: "Bank",
        account_number: "123",
        is_active: true
      },
      undefined
    ]);
    expect(client.calls[1]).toEqual([
      "patch",
      "house_members",
      { id: "eq.member-1", house_id: "eq.house-1" },
      {
        name: "Mina Updated",
        color: "#16a34a",
        account_bank: "New Bank",
        account_number: "456",
        is_active: true
      },
      undefined
    ]);
  });

  it("replaces car trip passengers after creating a trip", async () => {
    const client = createFakeClient();
    const repository = createCarTripsRepository(client);

    await repository.create({
      date: "2026-05-12",
      title: "Airport",
      driverId: "m1",
      paidBy: "m1",
      distanceKm: 10,
      fuelPricePerLiter: 1800,
      fuelEfficiencyKmPerLiter: 12,
      parkingFee: 0,
      tollFee: 0,
      extraFee: 0,
      memo: null,
      passengers: [{ memberId: "m1", shareType: "equal", amount: null, ratio: null }]
    });

    expect(client.calls).toContainEqual([
      "insert",
      "car_trip_passengers",
      {
        house_id: "house-1",
        car_trip_id: "new-id",
        member_id: "m1",
        share_type: "equal",
        amount: null,
        ratio: null
      },
      undefined
    ]);
  });

  it("checks expense updated_at before updating to avoid overwriting another save", async () => {
    const client = createFakeClient();
    const repository = createExpensesRepository(client);

    await repository.update("expense-1", {
      date: "2026-06-03",
      title: "Dinner",
      amount: 30000,
      paidBy: "m1",
      category: "grocery",
      memo: null,
      participants: [],
      updatedAt: "2026-06-03T10:00:00.000Z"
    });

    expect(client.calls[0]).toEqual([
      "patch",
      "expenses",
      { id: "eq.expense-1", house_id: "eq.house-1", updated_at: "eq.2026-06-03T10:00:00.000Z" },
      {
        date: "2026-06-03",
        title: "Dinner",
        amount: 30000,
        paid_by_member_id: "m1",
        category: "grocery",
        memo: null
      },
      { columns: "*" }
    ]);
  });

  it("throws when an expense was already updated by someone else", async () => {
    const client = createConflictClient();
    const repository = createExpensesRepository(client);

    await expect(
      repository.update("expense-1", {
        date: "2026-06-03",
        title: "Dinner",
        amount: 30000,
        paidBy: "m1",
        category: "grocery",
        memo: null,
        participants: [],
        updatedAt: "2026-06-03T10:00:00.000Z"
      })
    ).rejects.toThrow("다른 사람이 먼저 수정했습니다");
  });
});

describe("Mock repositories", () => {
  it("hides deactivated chores from the active chore list", async () => {
    const repository = createMockChoresRepository();
    const chore = await repository.create({
      name: "테스트 청소",
      description: "삭제 테스트",
      frequency: "weekly",
      difficulty: 1,
      defaultDueDay: 1,
      isActive: true,
      checklist: []
    });

    await repository.deactivate(chore.id);

    expect((await repository.list()).some((item) => item.id === chore.id)).toBe(false);
  });

  it("updates chore assignment status and note", async () => {
    const repository = createMockChoreAssignmentsRepository();
    const assignment = await repository.create({
      choreId: "c1",
      memberId: "m1",
      year: 2026,
      month: 6,
      week: 1,
      dueDate: "2026-06-05",
      status: "pending",
      completedAt: null,
      note: null
    });

    const updated = await repository.update(assignment.id, {
      status: "skipped",
      completedAt: null,
      note: "비 예보로 다음 주 처리"
    });

    expect(updated).toMatchObject({
      id: assignment.id,
      status: "skipped",
      completedAt: null,
      note: "비 예보로 다음 주 처리"
    });
  });
});

describe("Supabase mappers", () => {
  it("converts nested rows into app models", () => {
    expect(
      toExpense({
        id: "e1",
        date: "2026-05-12",
        title: "Dinner",
        amount: 12000,
        paid_by_member_id: "m1",
        category: "grocery",
        memo: null,
        expense_participants: [{ member_id: "m1", share_type: "equal", amount: null, ratio: null }]
      })
    ).toEqual({
      id: "e1",
      date: "2026-05-12",
      title: "Dinner",
      amount: 12000,
      paidBy: "m1",
      category: "grocery",
      memo: null,
      participants: [{ memberId: "m1", shareType: "equal", amount: null, ratio: null }]
    });

    expect(
      toChore({
        id: "c1",
        name: "Trash",
        description: null,
        frequency: "weekly",
        difficulty: 2,
        default_due_day: 1,
        is_active: true,
        checklist: ["bag"]
      })
    ).toMatchObject({ id: "c1", defaultDueDay: 1, checklist: ["bag"] });
  });
});
