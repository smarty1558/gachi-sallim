export type ExpenseCategory = "utility" | "shared_item" | "grocery" | "repair" | "car" | "etc";
export type PaymentStatus = "paid" | "unpaid" | "partial";
export type ChoreFrequency = "weekly" | "biweekly" | "monthly" | "as_needed";
export type ChoreDifficulty = 1 | 2 | 3 | 4 | 5;
export type ChoreStatus = "pending" | "done" | "missed" | "skipped";
export type ExpenseShareType = "equal" | "fixed" | "ratio";
export type CurrencyCode = "KRW";

export interface Member {
  id: string;
  name: string;
  color: string;
  accountBank: string;
  accountNumber: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Chore {
  id: string;
  name: string;
  description: string;
  frequency: ChoreFrequency;
  difficulty: ChoreDifficulty;
  defaultDueDay: number;
  isActive: boolean;
  checklist: string[];
}

export interface ChoreAssignment {
  id: string;
  choreId: string;
  memberId: string;
  year: number;
  month: number;
  week: number;
  dueDate: string;
  status: ChoreStatus;
  completedAt: string | null;
  note: string | null;
}

export interface ExpenseParticipant {
  memberId: string;
  shareType: ExpenseShareType;
  amount: number | null;
  ratio: number | null;
}

export interface Expense {
  id: string;
  date: string;
  title: string;
  amount: number;
  paidBy: string;
  category: ExpenseCategory;
  memo: string | null;
  participants: ExpenseParticipant[];
  updatedAt?: string;
}

export interface CarTripPassenger extends ExpenseParticipant {}

export interface CarTrip {
  id: string;
  date: string;
  title: string;
  driverId: string;
  paidBy: string;
  distanceKm: number;
  fuelPricePerLiter: number;
  fuelEfficiencyKmPerLiter: number;
  parkingFee: number;
  tollFee: number;
  extraFee: number;
  passengers: CarTripPassenger[];
  memo: string | null;
  updatedAt?: string;
}

export interface SettlementBalance {
  memberId: string;
  paid: number;
  shouldPay: number;
  balance: number;
  status: PaymentStatus;
}

export interface SettlementTransfer {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  reason: string;
  status: PaymentStatus;
}

export interface HouseSettings {
  houseName: string;
  defaultFuelPricePerLiter: number;
  defaultFuelEfficiencyKmPerLiter: number;
  settlementDay: number;
  choreWeekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultPenaltyAmount: number;
  currency: CurrencyCode;
}
