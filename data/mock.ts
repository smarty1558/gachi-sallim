import type {
  CarTrip,
  Chore,
  ChoreAssignment,
  Expense,
  ExpenseParticipant,
  HouseSettings,
  Member,
  SettlementBalance,
  SettlementTransfer
} from "@/types";

export const currentYear = 2026;
export const currentMonth = 5;
export const currentMonthLabel = "2026-05";

export const members: Member[] = [
  {
    id: "m1",
    name: "김민준",
    color: "#16a34a",
    accountBank: "카카오뱅크",
    accountNumber: "3333-12-1204",
    isActive: true,
    createdAt: "2026-01-01T09:00:00+09:00"
  },
  {
    id: "m2",
    name: "이지은",
    color: "#2563eb",
    accountBank: "토스뱅크",
    accountNumber: "1000-44-4421",
    isActive: true,
    createdAt: "2026-01-01T09:00:00+09:00"
  },
  {
    id: "m3",
    name: "박서준",
    color: "#f97316",
    accountBank: "신한은행",
    accountNumber: "110-8830-8830",
    isActive: true,
    createdAt: "2026-01-01T09:00:00+09:00"
  },
  {
    id: "m4",
    name: "최하린",
    color: "#9333ea",
    accountBank: "국민은행",
    accountNumber: "7019-01-7019",
    isActive: true,
    createdAt: "2026-01-01T09:00:00+09:00"
  }
];

export const chores: Chore[] = [
  {
    id: "c1",
    name: "거실 청소",
    description: "바닥 청소, 테이블 정리, 공용 물건 제자리 두기",
    frequency: "weekly",
    difficulty: 2,
    defaultDueDay: 1,
    isActive: true,
    checklist: ["청소기 돌리기", "테이블 닦기", "쿠션 정리"]
  },
  {
    id: "c2",
    name: "화장실 청소",
    description: "세면대, 변기, 바닥과 배수구를 청소합니다.",
    frequency: "weekly",
    difficulty: 4,
    defaultDueDay: 2,
    isActive: true,
    checklist: ["세면대 닦기", "변기 청소", "배수구 머리카락 제거"]
  },
  {
    id: "c3",
    name: "주방 정리",
    description: "싱크대와 조리대를 정리하고 음식물 쓰레기를 확인합니다.",
    frequency: "weekly",
    difficulty: 3,
    defaultDueDay: 3,
    isActive: true,
    checklist: ["싱크대 비우기", "조리대 닦기", "음식물 쓰레기 확인"]
  },
  {
    id: "c4",
    name: "분리수거",
    description: "재활용품을 종류별로 모아 배출합니다.",
    frequency: "weekly",
    difficulty: 2,
    defaultDueDay: 4,
    isActive: true,
    checklist: ["플라스틱 정리", "종이류 묶기", "배출함 확인"]
  },
  {
    id: "c5",
    name: "냉장고 정리",
    description: "유통기한 지난 음식과 공용 식재료 상태를 확인합니다.",
    frequency: "monthly",
    difficulty: 3,
    defaultDueDay: 15,
    isActive: true,
    checklist: ["유통기한 확인", "공용 칸 닦기", "버릴 음식 공유"]
  },
  {
    id: "c6",
    name: "베란다 청소",
    description: "먼지와 물건 적재 상태를 확인합니다.",
    frequency: "monthly",
    difficulty: 3,
    defaultDueDay: 18,
    isActive: true,
    checklist: ["바닥 쓸기", "공용 물건 정리", "창틀 닦기"]
  },
  {
    id: "c7",
    name: "공용 세탁",
    description: "발매트와 행주 등 공용 세탁물을 처리합니다.",
    frequency: "biweekly",
    difficulty: 2,
    defaultDueDay: 7,
    isActive: true,
    checklist: ["발매트 세탁", "행주 교체", "건조 후 제자리"]
  },
  {
    id: "c8",
    name: "현관 정리",
    description: "신발장 주변과 택배 박스를 정리합니다.",
    frequency: "as_needed",
    difficulty: 1,
    defaultDueDay: 6,
    isActive: true,
    checklist: ["택배 박스 접기", "신발 정리", "바닥 쓸기"]
  }
];

export const choreAssignments: ChoreAssignment[] = [
  {
    id: "a1",
    choreId: "c1",
    memberId: "m1",
    year: currentYear,
    month: currentMonth,
    week: 1,
    dueDate: "2026-05-04",
    status: "done",
    completedAt: "2026-05-04T20:30:00+09:00",
    note: null
  },
  {
    id: "a2",
    choreId: "c2",
    memberId: "m2",
    year: currentYear,
    month: currentMonth,
    week: 1,
    dueDate: "2026-05-05",
    status: "pending",
    completedAt: null,
    note: null
  },
  {
    id: "a3",
    choreId: "c3",
    memberId: "m3",
    year: currentYear,
    month: currentMonth,
    week: 1,
    dueDate: "2026-05-06",
    status: "missed",
    completedAt: null,
    note: "출장으로 미완료"
  },
  {
    id: "a4",
    choreId: "c4",
    memberId: "m4",
    year: currentYear,
    month: currentMonth,
    week: 1,
    dueDate: "2026-05-07",
    status: "pending",
    completedAt: null,
    note: null
  },
  {
    id: "a5",
    choreId: "c5",
    memberId: "m1",
    year: currentYear,
    month: currentMonth,
    week: 3,
    dueDate: "2026-05-15",
    status: "pending",
    completedAt: null,
    note: null
  },
  {
    id: "a6",
    choreId: "c6",
    memberId: "m2",
    year: currentYear,
    month: currentMonth,
    week: 3,
    dueDate: "2026-05-18",
    status: "skipped",
    completedAt: null,
    note: "비 예보로 다음 주 처리"
  }
];

function equalParticipants(amount: number, memberIds = members.map((member) => member.id)): ExpenseParticipant[] {
  const share = Math.round(amount / memberIds.length);

  return memberIds.map((memberId) => ({
    memberId,
    shareType: "equal",
    amount: share,
    ratio: null
  }));
}

export const expenses: Expense[] = [
  {
    id: "e1",
    date: "2026-05-03",
    title: "전기요금",
    amount: 84200,
    paidBy: "m1",
    category: "utility",
    memo: null,
    participants: equalParticipants(84200)
  },
  {
    id: "e2",
    date: "2026-05-08",
    title: "이마트 장보기",
    amount: 126800,
    paidBy: "m3",
    category: "grocery",
    memo: "쌀, 계란, 세제, 간식",
    participants: equalParticipants(126800)
  },
  {
    id: "e3",
    date: "2026-05-10",
    title: "공용 세제",
    amount: 24800,
    paidBy: "m2",
    category: "shared_item",
    memo: null,
    participants: equalParticipants(24800)
  },
  {
    id: "e4",
    date: "2026-05-12",
    title: "인터넷 요금",
    amount: 33000,
    paidBy: "m4",
    category: "utility",
    memo: null,
    participants: equalParticipants(33000)
  },
  {
    id: "e5",
    date: "2026-05-14",
    title: "싱크대 수리",
    amount: 64000,
    paidBy: "m2",
    category: "repair",
    memo: "기사 방문 수리",
    participants: equalParticipants(64000)
  }
];

export const carTrips: CarTrip[] = [
  {
    id: "t1",
    date: "2026-05-04",
    title: "양평 장보기",
    driverId: "m1",
    paidBy: "m1",
    distanceKm: 76,
    fuelPricePerLiter: 1800,
    fuelEfficiencyKmPerLiter: 12,
    parkingFee: 4000,
    tollFee: 6200,
    extraFee: 0,
    passengers: equalParticipants(26920).map((participant) => ({ ...participant })),
    memo: null
  },
  {
    id: "t2",
    date: "2026-05-11",
    title: "코스트코 픽업",
    driverId: "m3",
    paidBy: "m3",
    distanceKm: 42,
    fuelPricePerLiter: 1800,
    fuelEfficiencyKmPerLiter: 12,
    parkingFee: 0,
    tollFee: 0,
    extraFee: 0,
    passengers: equalParticipants(9240, ["m1", "m3"]).map((participant) => ({ ...participant })),
    memo: "민준, 서준만 이용"
  }
];

export const settlementBalances: SettlementBalance[] = [
  { memberId: "m1", paid: 130400, shouldPay: 93100, balance: 37300, status: "paid" },
  { memberId: "m2", paid: 88800, shouldPay: 142550, balance: -53750, status: "unpaid" },
  { memberId: "m3", paid: 136040, shouldPay: 101840, balance: 34200, status: "paid" },
  { memberId: "m4", paid: 33000, shouldPay: 50750, balance: -17750, status: "partial" }
];

export const settlementTransfers: SettlementTransfer[] = [
  { id: "s1", fromMemberId: "m2", toMemberId: "m1", amount: 37300, reason: "5월 공용비 정산", status: "unpaid" },
  { id: "s2", fromMemberId: "m2", toMemberId: "m3", amount: 16450, reason: "5월 공용비 정산", status: "unpaid" },
  { id: "s3", fromMemberId: "m4", toMemberId: "m3", amount: 17750, reason: "5월 공용비 정산", status: "partial" }
];

export const houseSettings: HouseSettings = {
  houseName: "같이살림 하우스",
  defaultFuelPricePerLiter: 1800,
  defaultFuelEfficiencyKmPerLiter: 12,
  settlementDay: 25,
  choreWeekStartsOn: 1,
  defaultPenaltyAmount: 10000,
  currency: "KRW"
};
