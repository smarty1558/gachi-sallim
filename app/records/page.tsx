"use client";

import { useCallback, useMemo, useState } from "react";
import { Car, ReceiptText, WalletCards, type LucideIcon } from "lucide-react";
import { AmountRow } from "@/components/AmountRow";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { PageHeader } from "@/components/PageHeader";
import { currentMonth, currentYear, getCarTripsRepository, getExpensesRepository, getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { CarTrip, Expense, ExpenseCategory, Member } from "@/types";
import { filterByMonth, getAvailableMonths, getMonthValue, parseMonthValue } from "@/utils/monthlyRecords";
import {
  calculateMonthlyBalances,
  generateSettlementTransfers,
  getCarTripAmount,
  getCarTripCostPerKm,
  getCarTripTotal,
  getExpenseTotal
} from "@/utils/settlement";
import { formatCurrency, formatDate } from "@/utils/format";

type RecordTab = "expenses" | "cars" | "settlement";

const tabs: { id: RecordTab; label: string; icon: LucideIcon }[] = [
  { id: "expenses", label: "비용", icon: ReceiptText },
  { id: "cars", label: "차량", icon: Car },
  { id: "settlement", label: "정산", icon: WalletCards }
];

const categoryLabels: Record<ExpenseCategory, string> = {
  utility: "공과금",
  shared_item: "공용물품",
  grocery: "장보기",
  repair: "수리",
  car: "차량",
  etc: "기타"
};

export default function RecordsPage() {
  const load = useCallback(async () => {
    const [members, expenses, carTrips] = await Promise.all([
      getMembersRepository().list(),
      getExpensesRepository().list(),
      getCarTripsRepository().list()
    ]);

    return { members, expenses, carTrips };
  }, []);
  const { data, error, isLoading, reload } = useAsyncResource(load);
  const [activeTab, setActiveTab] = useState<RecordTab>("expenses");
  const [selectedMonthValue, setSelectedMonthValue] = useState(getMonthValue(currentYear, currentMonth));
  const selectedMonth = parseMonthValue(selectedMonthValue);
  const monthOptions = useMemo(() => {
    if (!data) {
      return [{ year: currentYear, month: currentMonth, label: `${currentYear}년 ${currentMonth}월` }];
    }

    const options = getAvailableMonths({ ...data, choreAssignments: [] });
    const currentValue = getMonthValue(currentYear, currentMonth);

    if (!options.some((option) => getMonthValue(option.year, option.month) === currentValue)) {
      options.unshift({ year: currentYear, month: currentMonth, label: `${currentYear}년 ${currentMonth}월` });
    }

    return options;
  }, [data]);
  const members = data?.members ?? [];
  const monthlyExpenses = data ? filterByMonth(data.expenses, selectedMonth.year, selectedMonth.month) : [];
  const monthlyCarTrips = data ? filterByMonth(data.carTrips, selectedMonth.year, selectedMonth.month) : [];
  const balances = data ? calculateMonthlyBalances(data.expenses, data.carTrips, data.members, selectedMonth.year, selectedMonth.month) : [];
  const transfers = generateSettlementTransfers(balances);

  return (
    <>
      <PageHeader title="기록" description="월별 비용, 차량, 정산 기록을 확인합니다." />
      {isLoading ? <LoadingState label="기록을 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!isLoading && !error && data ? (
        <>
          <label className="mb-4 block">
            <span className="text-sm font-bold text-slate-700">조회 월</span>
            <select
              className="mt-1 min-h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base font-bold text-ink"
              value={selectedMonthValue}
              onChange={(event) => setSelectedMonthValue(event.target.value)}
            >
              {monthOptions.map((option) => (
                <option key={getMonthValue(option.year, option.month)} value={getMonthValue(option.year, option.month)}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="mb-4 grid grid-cols-3 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-md border text-xs font-black ${
                    isActive ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  <Icon aria-hidden="true" className="mb-1 h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "expenses" ? <ExpenseRecords expenses={monthlyExpenses} members={members} /> : null}
          {activeTab === "cars" ? <CarRecords carTrips={monthlyCarTrips} members={members} /> : null}
          {activeTab === "settlement" ? <SettlementRecords balances={balances} transfers={transfers} members={members} /> : null}
        </>
      ) : null}
    </>
  );
}

function ExpenseRecords({ expenses, members }: { expenses: Expense[]; members: Member[] }) {
  if (expenses.length === 0) {
    return <EmptyState label="이 달의 비용 기록이 없습니다." />;
  }

  return (
    <div className="space-y-3">
      <Card>
        <AmountRow label="총 공용비" amount={getExpenseTotal(expenses)} strong />
      </Card>
      {expenses.map((expense) => {
        const payer = members.find((member) => member.id === expense.paidBy);

        return (
          <Card key={expense.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-black text-ink">{expense.title}</p>
                <p className="text-sm text-slate-600">
                  {formatDate(expense.date)} · {categoryLabels[expense.category]} · {payer?.name ?? "미지정"} 결제
                </p>
              </div>
              <p className="shrink-0 font-black tabular-nums text-ink">{formatCurrency(expense.amount)}</p>
            </div>
            {expense.memo ? <p className="mt-2 rounded-md bg-slate-50 p-2 text-sm text-slate-600">{expense.memo}</p> : null}
          </Card>
        );
      })}
    </div>
  );
}

function CarRecords({ carTrips, members }: { carTrips: CarTrip[]; members: Member[] }) {
  if (carTrips.length === 0) {
    return <EmptyState label="이 달의 차량 기록이 없습니다." />;
  }

  return (
    <div className="space-y-3">
      <Card>
        <AmountRow label="총 차량비" amount={getCarTripTotal(carTrips)} strong />
      </Card>
      {carTrips.map((trip) => {
        const driver = members.find((member) => member.id === trip.driverId);
        const payer = members.find((member) => member.id === trip.paidBy);

        return (
          <Card key={trip.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-black text-ink">{trip.title}</p>
                <p className="text-sm text-slate-600">
                  {formatDate(trip.date)} · 운전자 {driver?.name ?? "미지정"} · 결제 {payer?.name ?? "미지정"}
                </p>
              </div>
              <p className="shrink-0 font-black tabular-nums text-ink">{formatCurrency(getCarTripAmount(trip))}</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-md bg-slate-50 p-2">
                <p className="text-slate-500">거리</p>
                <p className="font-bold text-ink">{trip.distanceKm}km</p>
              </div>
              <div className="rounded-md bg-slate-50 p-2">
                <p className="text-slate-500">km당 단가</p>
                <p className="font-bold text-ink">{formatCurrency(getCarTripCostPerKm(trip))}</p>
              </div>
            </div>
            {trip.memo ? <p className="mt-2 rounded-md bg-slate-50 p-2 text-sm text-slate-600">{trip.memo}</p> : null}
          </Card>
        );
      })}
    </div>
  );
}

function SettlementRecords({
  balances,
  transfers,
  members
}: {
  balances: ReturnType<typeof calculateMonthlyBalances>;
  transfers: ReturnType<typeof generateSettlementTransfers>;
  members: Member[];
}) {
  if (balances.length === 0) {
    return <EmptyState label="이 달의 정산 기록이 없습니다." />;
  }

  return (
    <div className="space-y-3">
      <Card>
        <h2 className="mb-3 text-lg font-black text-ink">멤버별 정산</h2>
        <div className="space-y-3">
          {balances.map((balance) => {
            const member = members.find((item) => item.id === balance.memberId);

            return (
              <div key={balance.memberId} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {member ? <MemberAvatar name={member.name} color={member.color} size="sm" /> : null}
                  <span className="font-bold text-ink">{member?.name ?? "미지정"}</span>
                </div>
                <span className={`font-black tabular-nums ${balance.balance < 0 ? "text-rose-700" : "text-brand-700"}`}>
                  {formatCurrency(balance.balance)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-black text-ink">송금 기록</h2>
        {transfers.length === 0 ? <p className="text-sm font-bold text-slate-600">송금할 금액이 없습니다.</p> : null}
        <div className="space-y-3">
          {transfers.map((transfer) => {
            const from = members.find((item) => item.id === transfer.fromMemberId);
            const to = members.find((item) => item.id === transfer.toMemberId);

            return (
              <div key={transfer.id} className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-700">
                  <span className="font-bold text-ink">{from?.name}</span> → <span className="font-bold text-ink">{to?.name}</span>
                </p>
                <p className="font-black tabular-nums text-ink">{formatCurrency(transfer.amount)}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
