import { describe, expect, it } from "vitest";
import type { Chore, ChoreAssignment, HouseSettings, Member } from "../types";
import { generateMonthlyChoreAssignments, getAverageChoreDifficulty } from "./choreAssignments";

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
    createdAt: "2026-01-02T00:00:00+09:00"
  },
  {
    id: "m3",
    name: "박서준",
    color: "#f97316",
    accountBank: "신한은행",
    accountNumber: "333",
    isActive: true,
    createdAt: "2026-01-03T00:00:00+09:00"
  },
  {
    id: "m4",
    name: "최하린",
    color: "#9333ea",
    accountBank: "국민은행",
    accountNumber: "444",
    isActive: false,
    createdAt: "2026-01-04T00:00:00+09:00"
  }
];

const chores: Chore[] = [
  {
    id: "c1",
    name: "거실 청소",
    description: "거실 정리",
    frequency: "weekly",
    difficulty: 2,
    defaultDueDay: 1,
    isActive: true,
    checklist: []
  },
  {
    id: "c2",
    name: "화장실 청소",
    description: "화장실 정리",
    frequency: "weekly",
    difficulty: 5,
    defaultDueDay: 2,
    isActive: true,
    checklist: []
  },
  {
    id: "c3",
    name: "냉장고 정리",
    description: "냉장고 정리",
    frequency: "monthly",
    difficulty: 4,
    defaultDueDay: 15,
    isActive: true,
    checklist: []
  },
  {
    id: "c4",
    name: "비활성 청소",
    description: "쓰지 않는 청소",
    frequency: "weekly",
    difficulty: 1,
    defaultDueDay: 3,
    isActive: false,
    checklist: []
  },
  {
    id: "c5",
    name: "필요할 때만",
    description: "자동 배정 제외",
    frequency: "as_needed",
    difficulty: 1,
    defaultDueDay: 1,
    isActive: true,
    checklist: []
  }
];

const settings: HouseSettings = {
  houseName: "같이살림",
  defaultFuelPricePerLiter: 1800,
  defaultFuelEfficiencyKmPerLiter: 12,
  settlementDay: 25,
  choreWeekStartsOn: 1,
  defaultPenaltyAmount: 10000,
  currency: "KRW"
};

describe("generateMonthlyChoreAssignments", () => {
  it("assigns only active weekly and monthly chores to active members", () => {
    const assignments = generateMonthlyChoreAssignments({
      members,
      chores,
      year: 2026,
      month: 5,
      previousAssignments: [],
      settings
    });

    expect(assignments).toHaveLength(11);
    expect(assignments.every((assignment) => assignment.year === 2026 && assignment.month === 5)).toBe(true);
    expect(assignments.every((assignment) => assignment.status === "pending")).toBe(true);
    expect(assignments.some((assignment) => assignment.memberId === "m4")).toBe(false);
    expect(assignments.some((assignment) => assignment.choreId === "c4")).toBe(false);
    expect(assignments.some((assignment) => assignment.choreId === "c5")).toBe(false);
  });

  it("avoids assigning the same member to a chore repeatedly when another active member is available", () => {
    const previousAssignments: ChoreAssignment[] = [
      {
        id: "old-c1",
        choreId: "c1",
        memberId: "m1",
        year: 2026,
        month: 4,
        week: 4,
        dueDate: "2026-04-27",
        status: "done",
        completedAt: "2026-04-27T20:00:00+09:00",
        note: null
      }
    ];

    const assignments = generateMonthlyChoreAssignments({
      members,
      chores: chores.filter((chore) => chore.id === "c1"),
      year: 2026,
      month: 5,
      previousAssignments,
      settings
    });

    expect(assignments[0].memberId).not.toBe("m1");
  });

  it("spreads hard chores across members within the same week", () => {
    const hardChores: Chore[] = [
      { ...chores[1], id: "hard-1", defaultDueDay: 1 },
      { ...chores[1], id: "hard-2", defaultDueDay: 2 },
      { ...chores[1], id: "hard-3", defaultDueDay: 3 }
    ];

    const assignments = generateMonthlyChoreAssignments({
      members,
      chores: hardChores,
      year: 2026,
      month: 5,
      previousAssignments: [],
      settings
    });

    const firstWeekHardAssignments = assignments.filter((assignment) => assignment.week === 1);
    const uniqueMembers = new Set(firstWeekHardAssignments.map((assignment) => assignment.memberId));

    expect(uniqueMembers.size).toBe(3);
  });

  it("uses average difficulty history so hard chores do not keep landing on the same person", () => {
    const historyChores: Chore[] = [
      { ...chores[0], id: "old-hard", difficulty: 5, isActive: false },
      { ...chores[0], id: "old-easy", difficulty: 1, isActive: false },
      { ...chores[1], id: "next-hard", difficulty: 5, frequency: "monthly", defaultDueDay: 5, isActive: true }
    ];
    const previousAssignments: ChoreAssignment[] = [
      {
        id: "history-hard",
        choreId: "old-hard",
        memberId: "m1",
        year: 2026,
        month: 4,
        week: 1,
        dueDate: "2026-04-06",
        status: "done",
        completedAt: "2026-04-06T20:00:00+09:00",
        note: null
      },
      {
        id: "history-easy",
        choreId: "old-easy",
        memberId: "m2",
        year: 2026,
        month: 4,
        week: 1,
        dueDate: "2026-04-07",
        status: "done",
        completedAt: "2026-04-07T20:00:00+09:00",
        note: null
      }
    ];

    const assignments = generateMonthlyChoreAssignments({
      members: members.filter((member) => member.id !== "m3"),
      chores: historyChores,
      year: 2026,
      month: 5,
      previousAssignments,
      settings
    });

    expect(assignments).toHaveLength(1);
    expect(assignments[0].memberId).toBe("m2");
  });
});

describe("getAverageChoreDifficulty", () => {
  it("returns zero when there is no assignment yet", () => {
    expect(getAverageChoreDifficulty({ assignments: 0, difficulty: 0 })).toBe(0);
  });

  it("returns total difficulty divided by assignment count", () => {
    expect(getAverageChoreDifficulty({ assignments: 4, difficulty: 10 })).toBe(2.5);
  });
});
