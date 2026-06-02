"use client";

import { useCallback } from "react";
import { AmountRow } from "@/components/AmountRow";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { KakaoSummaryCopy } from "@/components/KakaoSummaryCopy";
import { MemberAvatar } from "@/components/MemberAvatar";
import { PageHeader } from "@/components/PageHeader";
import { currentMonth, currentMonthLabel, currentYear, getCarTripsRepository, getExpensesRepository, getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import { formatCurrency } from "@/utils/format";
import { calculateMonthlyBalances, generateSettlementTransfers, getMonthlySpendingTotal, getSpendingByCategory } from "@/utils/settlement";

const categoryLabels = {
  utility: "공과금",
  shared_item: "공용물품",
  grocery: "장보기",
  repair: "수리",
  car: "차량",
  etc: "기타"
};

export default function SettlementPage() {
  const load = useCallback(async () => {
    const [members, expenses, carTrips] = await Promise.all([getMembersRepository().list(), getExpensesRepository().list(), getCarTripsRepository().list()]);
    return { members, expenses, carTrips };
  }, []);
  const { data, error, isLoading, reload } = useAsyncResource(load);
  const members = data?.members ?? [];
  const balances = data ? calculateMonthlyBalances(data.expenses, data.carTrips, members, currentYear, currentMonth) : [];
  const transfers = generateSettlementTransfers(balances);
  const totalSpending = data ? getMonthlySpendingTotal(data.expenses, data.carTrips, currentYear, currentMonth) : 0;
  const categorySpending = data ? getSpendingByCategory(data.expenses, data.carTrips, currentYear, currentMonth) : [];
  const summary = createKakaoSummary(currentMonthLabel, transfers, members);

  return (
    <>
      <PageHeader title="정산" description="공용 비용과 차량비를 합쳐 최소 송금 제안을 계산합니다." />
      {isLoading ? <LoadingState label="정산 데이터를 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!isLoading && !error && data ? (
        <>
          <Card className="mb-4">
            <AmountRow label={`${currentMonthLabel} 총 지출`} amount={totalSpending} strong />
          </Card>

          <Card className="mb-5">
            <h2 className="mb-3 text-lg font-black text-ink">분류별 지출</h2>
            {categorySpending.length === 0 ? <p className="text-sm font-bold text-slate-600">이번 달 지출이 없습니다.</p> : null}
            <div className="space-y-3">
              {categorySpending.map((item) => <AmountRow key={item.category} label={categoryLabels[item.category]} amount={item.amount} />)}
            </div>
          </Card>

          <h2 className="mb-3 text-lg font-black text-ink">멤버별 정산</h2>
          {balances.length === 0 ? <div className="mb-5"><EmptyState label="정산할 멤버가 없습니다." /></div> : null}
          <div className="mb-5 space-y-3">
            {balances.map((balance) => {
              const member = members.find((item) => item.id === balance.memberId);
              return (
                <Card key={balance.memberId}>
                  <div className="flex items-center gap-3">
                    {member ? <MemberAvatar name={member.name} color={member.color} /> : null}
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-ink">{member?.name}</p>
                      <p className="text-sm text-slate-600">지출 {formatCurrency(balance.paid)} · 부담 {formatCurrency(balance.shouldPay)}</p>
                    </div>
                    <p className={`font-black tabular-nums ${balance.balance >= 0 ? "text-brand-700" : "text-rose-700"}`}>{formatCurrency(balance.balance)}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <h2 className="mb-3 text-lg font-black text-ink">송금 제안</h2>
          {transfers.length === 0 ? <div className="mb-5"><EmptyState label="송금 제안이 없습니다." /></div> : null}
          <div className="mb-5 space-y-3">
            {transfers.map((transfer) => {
              const from = members.find((item) => item.id === transfer.fromMemberId);
              const to = members.find((item) => item.id === transfer.toMemberId);
              return (
                <Card key={transfer.id}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-black text-ink">{from?.name} → {to?.name}</p>
                      <p className="text-sm text-slate-600">{to?.accountBank} {to?.accountNumber}</p>
                    </div>
                    <p className="shrink-0 font-black tabular-nums text-ink">{formatCurrency(transfer.amount)}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card>
            <h2 className="mb-3 text-lg font-black text-ink">공유 메시지</h2>
            <KakaoSummaryCopy summary={summary} />
          </Card>
        </>
      ) : null}
    </>
  );
}

function createKakaoSummary(monthLabel: string, transfers: ReturnType<typeof generateSettlementTransfers>, members: { id: string; name: string }[]) {
  if (transfers.length === 0) {
    return `[같이살림] ${monthLabel} 정산\n이번 달 추가 송금할 금액이 없습니다.`;
  }

  const lines = transfers.map((transfer) => {
    const from = members.find((member) => member.id === transfer.fromMemberId);
    const to = members.find((member) => member.id === transfer.toMemberId);
    return `- ${from?.name} → ${to?.name}: ${formatCurrency(transfer.amount)}`;
  });

  return [`[같이살림] ${monthLabel} 정산`, "아래 금액으로 송금해 주세요.", ...lines].join("\n");
}
