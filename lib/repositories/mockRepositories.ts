import {
  carTrips as initialCarTrips,
  choreAssignments as initialChoreAssignments,
  chores as initialChores,
  expenses as initialExpenses,
  houseSettings as initialHouseSettings,
  members as initialMembers
} from "../../data/mock";
import type { CarTrip, Chore, ChoreAssignment, Expense, HouseSettings, Member } from "../../types";
import type {
  CarTripsRepository,
  ChoreAssignmentsRepository,
  ChoresRepository,
  CreateCarTripInput,
  CreateChoreAssignmentInput,
  CreateChoreInput,
  CreateExpenseInput,
  CreateHouseSettingsInput,
  CreateMemberInput,
  ExpensesRepository,
  MembersRepository,
  SettingsRepository,
  UpdateCarTripInput,
  UpdateChoreAssignmentInput,
  UpdateChoreInput,
  UpdateExpenseInput,
  UpdateHouseSettingsInput,
  UpdateMemberInput
} from "./types";

let members = [...initialMembers];
let chores = [...initialChores];
let choreAssignments = [...initialChoreAssignments];
let expenses = [...initialExpenses];
let carTrips = [...initialCarTrips];
let houseSettings = initialHouseSettings;

export function createMockMembersRepository(): MembersRepository {
  return {
    async list() {
      return [...members].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    async getById(id) {
      return members.find((member) => member.id === id) ?? null;
    },
    async create(input: CreateMemberInput) {
      const member: Member = {
        ...input,
        id: makeId("member"),
        createdAt: new Date().toISOString()
      };
      members = [...members, member];
      return member;
    },
    async update(id: string, input: UpdateMemberInput) {
      const existing = members.find((member) => member.id === id);
      const member: Member = { ...(existing ?? members[0]), ...input, id, createdAt: existing?.createdAt ?? new Date().toISOString() };
      members = members.map((item) => (item.id === id ? member : item));
      return member;
    },
    async deactivate(id: string) {
      return this.update(id, { isActive: false });
    }
  };
}

export function createMockChoresRepository(): ChoresRepository {
  return {
    async list() {
      return chores.filter((chore) => chore.isActive);
    },
    async getById(id) {
      return chores.find((chore) => chore.id === id) ?? null;
    },
    async create(input: CreateChoreInput) {
      const chore: Chore = { ...input, id: makeId("chore") };
      chores = [...chores, chore];
      return chore;
    },
    async update(id: string, input: UpdateChoreInput) {
      const existing = chores.find((chore) => chore.id === id);
      const chore: Chore = { ...(existing ?? chores[0]), ...input, id };
      chores = chores.map((item) => (item.id === id ? chore : item));
      return chore;
    },
    async deactivate(id: string) {
      return this.update(id, { isActive: false });
    }
  };
}

export function createMockChoreAssignmentsRepository(): ChoreAssignmentsRepository {
  return {
    async list() {
      return [...choreAssignments].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    },
    async getById(id) {
      return choreAssignments.find((assignment) => assignment.id === id) ?? null;
    },
    async create(input: CreateChoreAssignmentInput) {
      const assignment: ChoreAssignment = { ...input, id: makeId("assignment") };
      choreAssignments = [...choreAssignments, assignment];
      return assignment;
    },
    async update(id: string, input: UpdateChoreAssignmentInput) {
      const existing = choreAssignments.find((assignment) => assignment.id === id);
      const assignment: ChoreAssignment = { ...(existing ?? choreAssignments[0]), ...input, id };
      choreAssignments = choreAssignments.map((item) => (item.id === id ? assignment : item));
      return assignment;
    },
    async softDelete(id: string) {
      choreAssignments = choreAssignments.filter((assignment) => assignment.id !== id);
    }
  };
}

export function createMockExpensesRepository(): ExpensesRepository {
  return {
    async list() {
      return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
    },
    async getById(id) {
      return expenses.find((expense) => expense.id === id) ?? null;
    },
    async create(input: CreateExpenseInput) {
      const expense: Expense = { ...input, id: makeId("expense") };
      expenses = [expense, ...expenses];
      return expense;
    },
    async update(id: string, input: UpdateExpenseInput) {
      const existing = expenses.find((expense) => expense.id === id);
      const expense: Expense = { ...(existing ?? expenses[0]), ...input, id };
      expenses = expenses.map((item) => (item.id === id ? expense : item));
      return expense;
    },
    async softDelete(id: string) {
      expenses = expenses.filter((expense) => expense.id !== id);
    }
  };
}

export function createMockCarTripsRepository(): CarTripsRepository {
  return {
    async list() {
      return [...carTrips].sort((a, b) => b.date.localeCompare(a.date));
    },
    async getById(id) {
      return carTrips.find((trip) => trip.id === id) ?? null;
    },
    async create(input: CreateCarTripInput) {
      const trip: CarTrip = { ...input, id: makeId("trip") };
      carTrips = [trip, ...carTrips];
      return trip;
    },
    async update(id: string, input: UpdateCarTripInput) {
      const existing = carTrips.find((trip) => trip.id === id);
      const trip: CarTrip = { ...(existing ?? carTrips[0]), ...input, id };
      carTrips = carTrips.map((item) => (item.id === id ? trip : item));
      return trip;
    },
    async softDelete(id: string) {
      carTrips = carTrips.filter((trip) => trip.id !== id);
    }
  };
}

export function createMockSettingsRepository(): SettingsRepository {
  return {
    async list() {
      return [houseSettings];
    },
    async get() {
      return houseSettings;
    },
    async getById() {
      return houseSettings;
    },
    async create(input: CreateHouseSettingsInput) {
      houseSettings = input;
      return houseSettings;
    },
    async update(_id: string, input: UpdateHouseSettingsInput) {
      houseSettings = { ...houseSettings, ...input };
      return houseSettings;
    }
  };
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
