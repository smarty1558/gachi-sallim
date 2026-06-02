import type { CarTrip, ChoreAssignment, Expense } from "@/types";

export interface MonthOption {
  year: number;
  month: number;
  label: string;
}

type DatedRecord = Expense | CarTrip;
type MonthlyRecord = ChoreAssignment;

export function filterByMonth<T extends DatedRecord | MonthlyRecord>(records: T[], year: number, month: number): T[] {
  return records.filter((record) => {
    if ("year" in record && "month" in record) {
      return record.year === year && record.month === month;
    }

    const date = new Date(record.date);

    return date.getFullYear() === year && date.getMonth() + 1 === month;
  });
}

export function getAvailableMonths({
  expenses,
  carTrips,
  choreAssignments
}: {
  expenses: Expense[];
  carTrips: CarTrip[];
  choreAssignments: ChoreAssignment[];
}): MonthOption[] {
  const keys = new Set<string>();

  for (const expense of expenses) {
    keys.add(getMonthKeyFromDate(expense.date));
  }

  for (const trip of carTrips) {
    keys.add(getMonthKeyFromDate(trip.date));
  }

  for (const assignment of choreAssignments) {
    keys.add(`${assignment.year}-${String(assignment.month).padStart(2, "0")}`);
  }

  return [...keys]
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const [year, month] = key.split("-").map(Number);

      return {
        year,
        month,
        label: `${year}년 ${month}월`
      };
    });
}

export function getMonthValue(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function parseMonthValue(value: string): MonthOption {
  const [year, month] = value.split("-").map(Number);

  return {
    year,
    month,
    label: `${year}년 ${month}월`
  };
}

function getMonthKeyFromDate(value: string) {
  const date = new Date(value);

  return getMonthValue(date.getFullYear(), date.getMonth() + 1);
}
