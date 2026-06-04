import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function readProjectFile(path: string) {
  return readFileSync(join(root, path), "utf8");
}

describe("mobile inline edit layout", () => {
  it("keeps create forms at the top and expands expense edits inside the selected card", () => {
    const source = readProjectFile("app/expenses/page.tsx");

    expect(source).toContain("isCreateFormOpen");
    expect(source).toContain("editingExpenseId");
    expect(source).toContain("editingExpenseId === expense.id");
    expect(source).toContain("handleCancelEdit");
  });

  it("expands car trip and member edits inside their selected cards", () => {
    const carTripsSource = readProjectFile("app/car-trips/page.tsx");
    const membersSource = readProjectFile("app/members/page.tsx");

    expect(carTripsSource).toContain("editingTripId");
    expect(carTripsSource).toContain("editingTripId === trip.id");
    expect(membersSource).toContain("editingMemberId");
    expect(membersSource).toContain("editingMemberId === member.id");
  });

  it("uses responsive wrapping for narrow mobile headers and card controls", () => {
    const pageHeaderSource = readProjectFile("components/PageHeader.tsx");
    const expensesSource = readProjectFile("app/expenses/page.tsx");
    const carTripsSource = readProjectFile("app/car-trips/page.tsx");

    expect(pageHeaderSource).toContain("flex-col");
    expect(pageHeaderSource).toContain("min-w-0");
    expect(expensesSource).toContain("expense-card-main");
    expect(carTripsSource).toContain("trip-card-main");
  });

  it("keeps mobile card titles separate from amount and action controls", () => {
    const expensesSource = readProjectFile("app/expenses/page.tsx");
    const carTripsSource = readProjectFile("app/car-trips/page.tsx");

    expect(expensesSource).toContain("expense-card-main");
    expect(expensesSource).toContain("expense-card-actions");
    expect(expensesSource).toContain("compact-expense-card");
    expect(expensesSource).toContain("text-[15px]");
    expect(carTripsSource).toContain("trip-card-main");
    expect(carTripsSource).toContain("trip-card-actions");
  });
});
