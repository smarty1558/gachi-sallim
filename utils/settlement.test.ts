import { describe, expect, it } from "vitest";
import type { CarTrip, Expense, Member } from "../types";
import {
  calculateCarTripShares,
  calculateExpenseShares,
  calculateMonthlyBalances,
  generateSettlementTransfers,
  getCarTripAmount
} from "./settlement";

const members: Member[] = [
  {
    id: "m1",
    name: "김민수",
    color: "#16a34a",
    accountBank: "카카오뱅크",
    accountNumber: "111",
    isActive: true,
    createdAt: "2026-01-01T00:00:00+09:00"
  },
  {
    id: "m2",
    name: "이도윤",
    color: "#2563eb",
    accountBank: "토스뱅크",
    accountNumber: "222",
    isActive: true,
    createdAt: "2026-01-01T00:00:00+09:00"
  },
  {
    id: "m3",
    name: "박서준",
    color: "#f97316",
    accountBank: "신한은행",
    accountNumber: "333",
    isActive: true,
    createdAt: "2026-01-01T00:00:00+09:00"
  }
];

describe("calculateExpenseShares", () => {
  it("splits equal shares and preserves the exact total", () => {
    const expense: Expense = {
      id: "e1",
      date: "2026-05-01",
      title: "장보기",
      amount: 10000,
      paidBy: "m1",
      category: "grocery",
      memo: null,
      participants: members.map((member) => ({
        memberId: member.id,
        shareType: "equal",
        amount: null,
        ratio: null
      }))
    };

    expect(calculateExpenseShares(expense)).toEqual([
      { memberId: "m1", amount: 3334 },
      { memberId: "m2", amount: 3333 },
      { memberId: "m3", amount: 3333 }
    ]);
  });

  it("uses fixed shares first and splits the remaining amount among equal participants", () => {
    const expense: Expense = {
      id: "e2",
      date: "2026-05-02",
      title: "수리비",
      amount: 30000,
      paidBy: "m1",
      category: "repair",
      memo: null,
      participants: [
        { memberId: "m1", shareType: "fixed", amount: 10000, ratio: null },
        { memberId: "m2", shareType: "equal", amount: null, ratio: null },
        { memberId: "m3", shareType: "equal", amount: null, ratio: null }
      ]
    };

    expect(calculateExpenseShares(expense)).toEqual([
      { memberId: "m1", amount: 10000 },
      { memberId: "m2", amount: 10000 },
      { memberId: "m3", amount: 10000 }
    ]);
  });

  it("uses percentage shares first and splits the remaining amount among equal participants", () => {
    const expense: Expense = {
      id: "e3",
      date: "2026-05-02",
      title: "공용비",
      amount: 50000,
      paidBy: "m1",
      category: "etc",
      memo: null,
      participants: [
        { memberId: "m1", shareType: "ratio", amount: null, ratio: 50 },
        { memberId: "m2", shareType: "equal", amount: null, ratio: null },
        { memberId: "m3", shareType: "equal", amount: null, ratio: null }
      ]
    };

    expect(calculateExpenseShares(expense)).toEqual([
      { memberId: "m1", amount: 25000 },
      { memberId: "m2", amount: 12500 },
      { memberId: "m3", amount: 12500 }
    ]);
  });
});

describe("calculateMonthlyBalances", () => {
  it("credits payers and charges participants for expenses and car trips in the selected month", () => {
    const expenses: Expense[] = [
      {
        id: "e1",
        date: "2026-05-03",
        title: "전기요금",
        amount: 9000,
        paidBy: "m1",
        category: "utility",
        memo: null,
        participants: members.map((member) => ({ memberId: member.id, shareType: "equal", amount: null, ratio: null }))
      },
      {
        id: "old",
        date: "2026-04-30",
        title: "지난달",
        amount: 9000,
        paidBy: "m2",
        category: "etc",
        memo: null,
        participants: members.map((member) => ({ memberId: member.id, shareType: "equal", amount: null, ratio: null }))
      }
    ];
    const carTrips: CarTrip[] = [
      {
        id: "t1",
        date: "2026-05-04",
        title: "픽업",
        driverId: "m2",
        paidBy: "m2",
        distanceKm: 10,
        fuelPricePerLiter: 2400,
        fuelEfficiencyKmPerLiter: 12,
        parkingFee: 1000,
        tollFee: 0,
        extraFee: 0,
        passengers: [
          { memberId: "m1", shareType: "equal", amount: null, ratio: null },
          { memberId: "m2", shareType: "equal", amount: null, ratio: null }
        ],
        memo: null
      }
    ];

    expect(calculateMonthlyBalances(expenses, carTrips, members, 2026, 5)).toEqual([
      { memberId: "m1", paid: 9000, shouldPay: 4500, balance: 4500, status: "paid" },
      { memberId: "m2", paid: 3000, shouldPay: 4500, balance: -1500, status: "unpaid" },
      { memberId: "m3", paid: 0, shouldPay: 3000, balance: -3000, status: "unpaid" }
    ]);
  });
});

describe("car trip calculation", () => {
  it("calculates total cost and splits it equally among passengers", () => {
    const trip: CarTrip = {
      id: "t2",
      date: "2026-05-05",
      title: "마트 픽업",
      driverId: "m1",
      paidBy: "m1",
      distanceKm: 15,
      fuelPricePerLiter: 1800,
      fuelEfficiencyKmPerLiter: 12,
      parkingFee: 1000,
      tollFee: 500,
      extraFee: 300,
      passengers: [
        { memberId: "m1", shareType: "equal", amount: null, ratio: null },
        { memberId: "m2", shareType: "equal", amount: null, ratio: null },
        { memberId: "m3", shareType: "equal", amount: null, ratio: null }
      ],
      memo: null
    };

    expect(getCarTripAmount(trip)).toBe(4050);
    expect(calculateCarTripShares(trip)).toEqual([
      { memberId: "m1", amount: 1350 },
      { memberId: "m2", amount: 1350 },
      { memberId: "m3", amount: 1350 }
    ]);
  });
});

describe("generateSettlementTransfers", () => {
  it("creates practical minimum transfers from debtors to creditors", () => {
    const transfers = generateSettlementTransfers([
      { memberId: "m1", paid: 0, shouldPay: 0, balance: 4500, status: "paid" },
      { memberId: "m2", paid: 0, shouldPay: 0, balance: -1500, status: "unpaid" },
      { memberId: "m3", paid: 0, shouldPay: 0, balance: -3000, status: "unpaid" }
    ]);

    expect(transfers).toEqual([
      {
        id: "transfer-m3-to-m1-1",
        fromMemberId: "m3",
        toMemberId: "m1",
        amount: 3000,
        reason: "월별 정산",
        status: "unpaid"
      },
      {
        id: "transfer-m2-to-m1-2",
        fromMemberId: "m2",
        toMemberId: "m1",
        amount: 1500,
        reason: "월별 정산",
        status: "unpaid"
      }
    ]);
  });
});
