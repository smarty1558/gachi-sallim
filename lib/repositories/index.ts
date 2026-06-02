import { createCarTripsRepository } from "./carTripsRepository";
import { createChoreAssignmentsRepository } from "./choreAssignmentsRepository";
import { createChoresRepository } from "./choresRepository";
import { createExpensesRepository } from "./expensesRepository";
import { createMembersRepository } from "./membersRepository";
import {
  createMockCarTripsRepository,
  createMockChoreAssignmentsRepository,
  createMockChoresRepository,
  createMockExpensesRepository,
  createMockMembersRepository,
  createMockSettingsRepository
} from "./mockRepositories";
import { createSettingsRepository } from "./settingsRepository";
import { hasSupabaseConfig } from "./supabaseClient";

export type {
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
  HousePeriod,
  MembersRepository,
  SettingsRepository,
  UpdateCarTripInput,
  UpdateChoreAssignmentInput,
  UpdateChoreInput,
  UpdateExpenseInput,
  UpdateHouseSettingsInput,
  UpdateMemberInput
} from "./types";

export { createCarTripsRepository } from "./carTripsRepository";
export { createChoreAssignmentsRepository } from "./choreAssignmentsRepository";
export { createChoresRepository } from "./choresRepository";
export { createExpensesRepository } from "./expensesRepository";
export { createMembersRepository } from "./membersRepository";
export { createSettingsRepository } from "./settingsRepository";

export const getMembersRepository = () => (hasSupabaseConfig() ? createMembersRepository() : createMockMembersRepository());
export const getChoresRepository = () => (hasSupabaseConfig() ? createChoresRepository() : createMockChoresRepository());
export const getChoreAssignmentsRepository = () =>
  hasSupabaseConfig() ? createChoreAssignmentsRepository() : createMockChoreAssignmentsRepository();
export const getExpensesRepository = () => (hasSupabaseConfig() ? createExpensesRepository() : createMockExpensesRepository());
export const getCarTripsRepository = () => (hasSupabaseConfig() ? createCarTripsRepository() : createMockCarTripsRepository());
export const getSettingsRepository = () => (hasSupabaseConfig() ? createSettingsRepository() : createMockSettingsRepository());

const now = new Date();

export const currentYear = now.getFullYear();
export const currentMonth = now.getMonth() + 1;
export const currentMonthLabel = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;
