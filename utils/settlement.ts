import type {
  CarTrip,
  CarTripPassenger,
  Expense,
  ExpenseCategory,
  ExpenseParticipant,
  Member,
  SettlementBalance,
  SettlementTransfer
} from "@/types";

export interface ExpenseShare {
  memberId: string;
  amount: number;
}

export interface CategorySpending {
  category: ExpenseCategory;
  amount: number;
}

export function getExpenseTotal(expenses: Expense[]) {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

export function getCarTripTotal(trips: CarTrip[]) {
  return trips.reduce((total, trip) => total + getCarTripAmount(trip), 0);
}

export function getUnpaidTotal(balances: SettlementBalance[]) {
  return balances
    .filter((balance) => balance.balance < 0)
    .reduce((total, balance) => total + Math.abs(balance.balance), 0);
}

export function calculateExpenseShares(expense: Expense): ExpenseShare[] {
  return calculateParticipantShares(expense.amount, expense.participants);
}

export function calculateMonthlyBalances(
  expenses: Expense[],
  carTrips: CarTrip[],
  members: Member[],
  year: number,
  month: number
): SettlementBalance[] {
  const balances = new Map(
    members
      .filter((member) => member.isActive)
      .map((member) => [
        member.id,
        {
          memberId: member.id,
          paid: 0,
          shouldPay: 0,
          balance: 0,
          status: "paid" as const
        }
      ])
  );

  for (const expense of expenses.filter((expense) => isInMonth(expense.date, year, month))) {
    applyPaidAmount(balances, expense.paidBy, expense.amount);
    applyShares(balances, calculateExpenseShares(expense));
  }

  for (const trip of carTrips.filter((trip) => isInMonth(trip.date, year, month))) {
    const amount = getCarTripAmount(trip);

    applyPaidAmount(balances, trip.paidBy, amount);
    applyShares(balances, calculateCarTripShares(trip));
  }

  return [...balances.values()].map((balance) => {
    const roundedPaid = Math.round(balance.paid);
    const roundedShouldPay = Math.round(balance.shouldPay);
    const net = roundedPaid - roundedShouldPay;

    return {
      memberId: balance.memberId,
      paid: roundedPaid,
      shouldPay: roundedShouldPay,
      balance: net,
      status: net < 0 ? "unpaid" : "paid"
    };
  });
}

export function generateSettlementTransfers(balances: SettlementBalance[]): SettlementTransfer[] {
  const creditors = balances
    .filter((balance) => balance.balance > 0)
    .map((balance) => ({ memberId: balance.memberId, amount: balance.balance }))
    .sort((a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId));
  const debtors = balances
    .filter((balance) => balance.balance < 0)
    .map((balance) => ({ memberId: balance.memberId, amount: Math.abs(balance.balance) }))
    .sort((a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId));
  const transfers: SettlementTransfer[] = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const amount = Math.min(creditor.amount, debtor.amount);

    if (amount > 0) {
      transfers.push({
        id: `transfer-${debtor.memberId}-to-${creditor.memberId}-${transfers.length + 1}`,
        fromMemberId: debtor.memberId,
        toMemberId: creditor.memberId,
        amount,
        reason: "월별 정산",
        status: "unpaid"
      });
    }

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount === 0) {
      creditorIndex += 1;
    }

    if (debtor.amount === 0) {
      debtorIndex += 1;
    }
  }

  return transfers;
}

export function getMonthlySpendingTotal(expenses: Expense[], carTrips: CarTrip[], year: number, month: number) {
  return (
    expenses.filter((expense) => isInMonth(expense.date, year, month)).reduce((total, expense) => total + expense.amount, 0) +
    carTrips.filter((trip) => isInMonth(trip.date, year, month)).reduce((total, trip) => total + getCarTripAmount(trip), 0)
  );
}

export function getSpendingByCategory(expenses: Expense[], carTrips: CarTrip[], year: number, month: number): CategorySpending[] {
  const totals = new Map<ExpenseCategory, number>();

  for (const expense of expenses.filter((expense) => isInMonth(expense.date, year, month))) {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
  }

  for (const trip of carTrips.filter((trip) => isInMonth(trip.date, year, month))) {
    totals.set("car", (totals.get("car") ?? 0) + getCarTripAmount(trip));
  }

  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
}

export function getCarTripAmount(trip: CarTrip) {
  return Math.round(getCarTripFuelCost(trip) + trip.parkingFee + trip.tollFee + trip.extraFee);
}

export function getCarTripFuelCost(trip: CarTrip) {
  if (trip.fuelEfficiencyKmPerLiter <= 0) {
    return 0;
  }

  return (trip.distanceKm / trip.fuelEfficiencyKmPerLiter) * trip.fuelPricePerLiter;
}

export function getCarTripCostPerKm(trip: CarTrip) {
  if (trip.fuelEfficiencyKmPerLiter <= 0) {
    return 0;
  }

  return trip.fuelPricePerLiter / trip.fuelEfficiencyKmPerLiter;
}

export function calculateCarTripShares(trip: CarTrip): ExpenseShare[] {
  return calculateParticipantShares(getCarTripAmount(trip), trip.passengers);
}

function calculateParticipantShares(amount: number, participants: ExpenseParticipant[] | CarTripPassenger[]): ExpenseShare[] {
  const fixedParticipants = participants.filter((participant) => participant.shareType === "fixed");
  const ratioParticipants = participants.filter((participant) => participant.shareType === "ratio");
  const equalParticipants = participants.filter((participant) => participant.shareType === "equal");
  const shares: ExpenseShare[] = fixedParticipants.map((participant) => ({
    memberId: participant.memberId,
    amount: clampShareAmount(participant.amount ?? 0, amount)
  }));
  const fixedTotal = shares.reduce((total, share) => total + share.amount, 0);
  const ratioShares = ratioParticipants.map((participant) => ({
    memberId: participant.memberId,
    amount: clampShareAmount(Math.round((amount * (participant.ratio ?? 0)) / 100), amount)
  }));
  const assignedTotal = fixedTotal + ratioShares.reduce((total, share) => total + share.amount, 0);
  const remainingAmount = Math.max(0, amount - assignedTotal);

  shares.push(...ratioShares);

  if (equalParticipants.length > 0) {
    shares.push(
      ...allocateAmount(
        remainingAmount,
        equalParticipants.map((participant) => ({ memberId: participant.memberId, weight: 1 }))
      )
    );
  }

  return normalizeTotal(shares, amount);
}

function clampShareAmount(value: number, totalAmount: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(Math.max(0, Math.round(value)), totalAmount);
}

function allocateAmount(amount: number, weightedMembers: { memberId: string; weight: number }[]): ExpenseShare[] {
  const totalWeight = weightedMembers.reduce((total, member) => total + member.weight, 0);
  const rawShares = weightedMembers.map((member) => ({
    memberId: member.memberId,
    amount: Math.floor((amount * member.weight) / Math.max(1, totalWeight))
  }));
  let remainder = amount - rawShares.reduce((total, share) => total + share.amount, 0);

  return rawShares.map((share) => {
    if (remainder <= 0) {
      return share;
    }

    remainder -= 1;

    return {
      ...share,
      amount: share.amount + 1
    };
  });
}

function normalizeTotal(shares: ExpenseShare[], expectedTotal: number) {
  const actualTotal = shares.reduce((total, share) => total + share.amount, 0);
  const difference = expectedTotal - actualTotal;

  if (shares.length > 0 && difference !== 0) {
    shares[0] = {
      ...shares[0],
      amount: shares[0].amount + difference
    };
  }

  return shares;
}

function applyPaidAmount(balances: Map<string, SettlementBalance>, memberId: string, amount: number) {
  const balance = balances.get(memberId);

  if (balance) {
    balance.paid += amount;
  }
}

function applyShares(balances: Map<string, SettlementBalance>, shares: ExpenseShare[]) {
  for (const share of shares) {
    const balance = balances.get(share.memberId);

    if (balance) {
      balance.shouldPay += share.amount;
    }
  }
}

function isInMonth(date: string, year: number, month: number) {
  const target = new Date(date);

  return target.getFullYear() === year && target.getMonth() + 1 === month;
}
