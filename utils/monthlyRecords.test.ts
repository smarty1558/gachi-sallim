import { describe, expect, it } from "vitest";
import type { CarTrip, ChoreAssignment, Expense } from "@/types";
import { filterByMonth, getAvailableMonths } from "./monthlyRecords";

const expenses = [
  { id: "e1", date: "2026-05-03" },
  { id: "e2", date: "2026-04-20" }
] as Expense[];

const carTrips = [
  { id: "t1", date: "2026-05-11" },
  { id: "t2", date: "2026-03-02" }
] as CarTrip[];

const assignments = [
  { id: "a1", year: 2026, month: 5, dueDate: "2026-05-04" },
  { id: "a2", year: 2026, month: 4, dueDate: "2026-04-06" }
] as ChoreAssignment[];

describe("filterByMonth", () => {
  it("filters records that use a date field", () => {
    expect(filterByMonth(expenses, 2026, 5)).toEqual([expenses[0]]);
    expect(filterByMonth(carTrips, 2026, 3)).toEqual([carTrips[1]]);
  });

  it("filters chore assignments by year and month fields", () => {
    expect(filterByMonth(assignments, 2026, 4)).toEqual([assignments[1]]);
  });
});

describe("getAvailableMonths", () => {
  it("returns unique months from expenses, car trips, and chore assignments newest first", () => {
    expect(getAvailableMonths({ expenses, carTrips, choreAssignments: assignments })).toEqual([
      { year: 2026, month: 5, label: "2026년 5월" },
      { year: 2026, month: 4, label: "2026년 4월" },
      { year: 2026, month: 3, label: "2026년 3월" }
    ]);
  });
});
