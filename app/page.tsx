"use client";

import { useCallback, useMemo, useState } from "react";
import { Card } from "@/components/Card";
import { ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { PageHeader } from "@/components/PageHeader";
import { QuickLinkGrid } from "@/components/QuickLinkGrid";
import { currentMonth, currentYear, getCarTripsRepository, getExpensesRepository, getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import { calculateMonthlyBalances, generateSettlementTransfers, getCarTripTotal, getExpenseTotal } from "@/utils/settlement";
import { formatCurrency } from "@/utils/format";
import { filterByMonth, getAvailableMonths, getMonthValue, parseMonthValue } from "@/utils/monthlyRecords";

export default function DashboardPage() {
  const load = useCallback(async () => {
    const [members, expenses, carTrips] = await Promise.all([
      getMembersRepository().list(),
      getExpensesRepository().list(),
      getCarTripsRepository().list()
    ]);

    return { members, expenses, carTrips };
  }, []);
  const { data, error, isLoading, reload } = useAsyncResource(load);
  const [selectedMonthValue, setSelectedMonthValue] = useState(getMonthValue(currentYear, currentMonth));
  const selectedMonth = parseMonthValue(selectedMonthValue);
  const members = data?.members ?? [];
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
  const monthlyExpenses = data ? filterByMonth(data.expenses, selectedMonth.year, selectedMonth.month) : [];
  const monthlyCarTrips = data ? filterByMonth(data.carTrips, selectedMonth.year, selectedMonth.month) : [];
  const balances = data ? calculateMonthlyBalances(data.expenses, data.carTrips, data.members, selectedMonth.year, selectedMonth.month) : [];
  const unpaidTransfers = generateSettlementTransfers(balances).filter((transfer) => transfer.status !== "paid");

  return (
    <>
      <PageHeader title="대시보드" description={`${selectedMonth.label} 기준으로 비용, 차량비, 정산 상태를 확인합니다.`} />
      {isLoading ? <LoadingState label="대시보드를 불러오는 중입니다." /> : null}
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

          <section className="mb-4 grid grid-cols-2 gap-3">
            <Card>
              <p className="text-sm font-semibold text-slate-500">이번 달 공용비</p>
              <p className="mt-2 text-2xl font-black tabular-nums text-ink">{formatCurrency(getExpenseTotal(monthlyExpenses))}</p>
            </Card>
            <Card>
              <p className="text-sm font-semibold text-slate-500">이번 달 차량비</p>
              <p className="mt-2 text-2xl font-black tabular-nums text-ink">{formatCurrency(getCarTripTotal(monthlyCarTrips))}</p>
            </Card>
          </section>

          {members.length > 0 ? (
            <section className="mb-5 flex -space-x-2">
              {members.map((member) => (
                <MemberAvatar key={member.id} name={member.name} color={member.color} size="lg" />
              ))}
            </section>
          ) : null}

          <Card className="mb-4">
            <h2 className="mb-3 text-lg font-black text-ink">정산 제안</h2>
            {unpaidTransfers.length === 0 ? <p className="text-sm font-bold text-slate-600">보낼 금액이 없습니다.</p> : null}
            <div className="space-y-3">
              {unpaidTransfers.map((transfer) => {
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
        </>
      ) : null}

      <QuickLinkGrid />
    </>
  );
}
