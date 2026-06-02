import type { CarTrip, Chore, ChoreAssignment, Expense, HouseSettings, Member } from "../../types";

export interface HousePeriod {
  currentYear: number;
  currentMonth: number;
  currentMonthLabel: string;
}

export interface RepositoryResult<T> {
  data: T;
}

export interface CrudRepository<TItem, TCreate, TUpdate> {
  list(): Promise<TItem[]>;
  getById(id: string): Promise<TItem | null>;
  create(input: TCreate): Promise<TItem>;
  update(id: string, input: TUpdate): Promise<TItem>;
}

export type CreateMemberInput = Omit<Member, "id" | "createdAt" | "updatedAt">;
export type UpdateMemberInput = Partial<CreateMemberInput> & { updatedAt?: string };

export type CreateChoreInput = Omit<Chore, "id">;
export type UpdateChoreInput = Partial<CreateChoreInput>;

export type CreateChoreAssignmentInput = Omit<ChoreAssignment, "id">;
export type UpdateChoreAssignmentInput = Partial<CreateChoreAssignmentInput>;

export type CreateExpenseInput = Omit<Expense, "id" | "updatedAt">;
export type UpdateExpenseInput = Partial<CreateExpenseInput> & { updatedAt?: string };

export type CreateCarTripInput = Omit<CarTrip, "id" | "updatedAt">;
export type UpdateCarTripInput = Partial<CreateCarTripInput> & { updatedAt?: string };

export type CreateHouseSettingsInput = HouseSettings;
export type UpdateHouseSettingsInput = Partial<HouseSettings>;

export interface MembersRepository extends CrudRepository<Member, CreateMemberInput, UpdateMemberInput> {
  deactivate(id: string): Promise<Member>;
}

export interface ChoresRepository extends CrudRepository<Chore, CreateChoreInput, UpdateChoreInput> {
  deactivate(id: string): Promise<Chore>;
}

export interface ChoreAssignmentsRepository extends CrudRepository<ChoreAssignment, CreateChoreAssignmentInput, UpdateChoreAssignmentInput> {
  softDelete(id: string): Promise<void>;
}

export interface ExpensesRepository extends CrudRepository<Expense, CreateExpenseInput, UpdateExpenseInput> {
  softDelete(id: string): Promise<void>;
}

export interface CarTripsRepository extends CrudRepository<CarTrip, CreateCarTripInput, UpdateCarTripInput> {
  softDelete(id: string): Promise<void>;
}

export interface SettingsRepository extends CrudRepository<HouseSettings, CreateHouseSettingsInput, UpdateHouseSettingsInput> {
  get(): Promise<HouseSettings | null>;
}
