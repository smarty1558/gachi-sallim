import { formatCurrency } from "@/utils/format";

export function AmountRow({ label, amount, strong = false }: { label: string; amount: number; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={strong ? "font-bold text-ink" : "text-sm text-slate-600"}>{label}</span>
      <span className={`tabular-nums ${strong ? "text-lg font-extrabold text-ink" : "text-sm font-bold text-slate-800"}`}>
        {formatCurrency(amount)}
      </span>
    </div>
  );
}
