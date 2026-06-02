import type { ChoreStatus, PaymentStatus } from "@/types";

const labels: Record<ChoreStatus | PaymentStatus, string> = {
  pending: "대기",
  done: "완료",
  missed: "미완료",
  skipped: "스킵",
  paid: "납부",
  unpaid: "미납",
  partial: "부분"
};

const styles: Record<ChoreStatus | PaymentStatus, string> = {
  pending: "bg-blue-50 text-blue-700 ring-blue-100",
  done: "bg-brand-50 text-brand-700 ring-brand-100",
  missed: "bg-rose-50 text-rose-700 ring-rose-100",
  skipped: "bg-slate-100 text-slate-700 ring-slate-200",
  paid: "bg-brand-50 text-brand-700 ring-brand-100",
  unpaid: "bg-rose-50 text-rose-700 ring-rose-100",
  partial: "bg-amber-50 text-amber-700 ring-amber-100"
};

export function StatusBadge({ status }: { status: ChoreStatus | PaymentStatus }) {
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-bold ring-1 ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
