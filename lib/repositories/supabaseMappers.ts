import type {
  CarTrip,
  CarTripPassenger,
  Chore,
  ChoreAssignment,
  ChoreDifficulty,
  ChoreFrequency,
  ChoreStatus,
  Expense,
  ExpenseCategory,
  ExpenseParticipant,
  ExpenseShareType,
  HouseSettings,
  Member
} from "../../types";

export interface MemberRow {
  id: string;
  name: string;
  color: string;
  account_bank: string | null;
  account_number: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ChoreRow {
  id: string;
  name: string;
  description: string | null;
  frequency: string;
  difficulty: number;
  default_due_day: number;
  is_active: boolean;
  checklist: string[] | null;
}

export interface ChoreAssignmentRow {
  id: string;
  chore_id: string;
  member_id: string;
  year: number;
  month: number;
  week: number;
  due_date: string;
  status: string;
  completed_at: string | null;
  note: string | null;
}

export interface ExpenseParticipantRow {
  member_id: string;
  share_type: string;
  amount: number | null;
  ratio: number | null;
}

export interface ExpenseRow {
  id: string;
  date: string;
  title: string;
  amount: number;
  paid_by_member_id: string;
  category: string;
  memo: string | null;
  updated_at?: string;
  expense_participants?: ExpenseParticipantRow[];
}

export interface CarTripPassengerRow {
  member_id: string;
  share_type: string;
  amount: number | null;
  ratio: number | null;
}

export interface CarTripRow {
  id: string;
  date: string;
  title: string;
  driver_member_id: string;
  paid_by_member_id: string;
  distance_km: number;
  fuel_price_per_liter: number;
  fuel_efficiency_km_per_liter: number;
  parking_fee: number;
  toll_fee: number;
  extra_fee: number;
  memo: string | null;
  updated_at?: string;
  car_trip_passengers?: CarTripPassengerRow[];
}

export interface HouseSettingsRow {
  id?: string;
  house_id?: string;
  default_fuel_price_per_liter: number;
  default_fuel_efficiency_km_per_liter: number;
  settlement_day: number;
  chore_week_starts_on: number;
  default_penalty_amount: number;
  currency: string;
  houses?: { name: string } | null;
}

export function toMember(row: MemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    accountBank: row.account_bank ?? "",
    accountNumber: row.account_number ?? "",
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function fromMember(input: Partial<Omit<Member, "id" | "createdAt">>) {
  return {
    name: input.name,
    color: input.color,
    account_bank: input.accountBank,
    account_number: input.accountNumber,
    is_active: input.isActive
  };
}

export function toChore(row: ChoreRow): Chore {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    frequency: row.frequency as ChoreFrequency,
    difficulty: row.difficulty as ChoreDifficulty,
    defaultDueDay: row.default_due_day,
    isActive: row.is_active,
    checklist: Array.isArray(row.checklist) ? row.checklist : []
  };
}

export function fromChore(input: Partial<Omit<Chore, "id">>) {
  return {
    name: input.name,
    description: input.description,
    frequency: input.frequency,
    difficulty: input.difficulty,
    default_due_day: input.defaultDueDay,
    is_active: input.isActive,
    checklist: input.checklist
  };
}

export function toChoreAssignment(row: ChoreAssignmentRow): ChoreAssignment {
  return {
    id: row.id,
    choreId: row.chore_id,
    memberId: row.member_id,
    year: row.year,
    month: row.month,
    week: row.week,
    dueDate: row.due_date,
    status: row.status as ChoreStatus,
    completedAt: row.completed_at,
    note: row.note
  };
}

export function fromChoreAssignment(input: Partial<Omit<ChoreAssignment, "id">>) {
  return {
    chore_id: input.choreId,
    member_id: input.memberId,
    year: input.year,
    month: input.month,
    week: input.week,
    due_date: input.dueDate,
    status: input.status,
    completed_at: input.completedAt,
    note: input.note
  };
}

export function toExpense(row: ExpenseRow): Expense {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    amount: row.amount,
    paidBy: row.paid_by_member_id,
    category: row.category as ExpenseCategory,
    memo: row.memo,
    participants: (row.expense_participants ?? []).map(toExpenseParticipant),
    updatedAt: row.updated_at
  };
}

export function fromExpense(input: Partial<Omit<Expense, "id" | "participants">>) {
  return {
    date: input.date,
    title: input.title,
    amount: input.amount,
    paid_by_member_id: input.paidBy,
    category: input.category,
    memo: input.memo
  };
}

export function fromExpenseParticipant(expenseId: string, houseId: string, participant: ExpenseParticipant) {
  return {
    house_id: houseId,
    expense_id: expenseId,
    member_id: participant.memberId,
    share_type: participant.shareType,
    amount: participant.amount,
    ratio: participant.ratio
  };
}

export function toCarTrip(row: CarTripRow): CarTrip {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    driverId: row.driver_member_id,
    paidBy: row.paid_by_member_id,
    distanceKm: Number(row.distance_km),
    fuelPricePerLiter: row.fuel_price_per_liter,
    fuelEfficiencyKmPerLiter: Number(row.fuel_efficiency_km_per_liter),
    parkingFee: row.parking_fee,
    tollFee: row.toll_fee,
    extraFee: row.extra_fee,
    memo: row.memo,
    passengers: (row.car_trip_passengers ?? []).map(toCarTripPassenger),
    updatedAt: row.updated_at
  };
}

export function fromCarTrip(input: Partial<Omit<CarTrip, "id" | "passengers">>) {
  return {
    date: input.date,
    title: input.title,
    driver_member_id: input.driverId,
    paid_by_member_id: input.paidBy,
    distance_km: input.distanceKm,
    fuel_price_per_liter: input.fuelPricePerLiter,
    fuel_efficiency_km_per_liter: input.fuelEfficiencyKmPerLiter,
    parking_fee: input.parkingFee,
    toll_fee: input.tollFee,
    extra_fee: input.extraFee,
    memo: input.memo
  };
}

export function fromCarTripPassenger(carTripId: string, houseId: string, passenger: CarTripPassenger) {
  return {
    house_id: houseId,
    car_trip_id: carTripId,
    member_id: passenger.memberId,
    share_type: passenger.shareType,
    amount: passenger.amount,
    ratio: passenger.ratio
  };
}

export function toHouseSettings(row: HouseSettingsRow): HouseSettings {
  return {
    houseName: row.houses?.name ?? "",
    defaultFuelPricePerLiter: row.default_fuel_price_per_liter,
    defaultFuelEfficiencyKmPerLiter: Number(row.default_fuel_efficiency_km_per_liter),
    settlementDay: row.settlement_day,
    choreWeekStartsOn: row.chore_week_starts_on as HouseSettings["choreWeekStartsOn"],
    defaultPenaltyAmount: row.default_penalty_amount,
    currency: row.currency as HouseSettings["currency"]
  };
}

export function fromHouseSettings(input: Partial<HouseSettings>) {
  return {
    default_fuel_price_per_liter: input.defaultFuelPricePerLiter,
    default_fuel_efficiency_km_per_liter: input.defaultFuelEfficiencyKmPerLiter,
    settlement_day: input.settlementDay,
    chore_week_starts_on: input.choreWeekStartsOn,
    default_penalty_amount: input.defaultPenaltyAmount,
    currency: input.currency
  };
}

function toExpenseParticipant(row: ExpenseParticipantRow): ExpenseParticipant {
  return {
    memberId: row.member_id,
    shareType: row.share_type as ExpenseShareType,
    amount: row.amount,
    ratio: row.ratio
  };
}

function toCarTripPassenger(row: CarTripPassengerRow): CarTripPassenger {
  return {
    memberId: row.member_id,
    shareType: row.share_type as ExpenseShareType,
    amount: row.amount,
    ratio: row.ratio
  };
}

export function removeUndefined<T extends Record<string, unknown>>(row: T) {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined));
}
