import { Card } from "@/components/Card";

export function LoadingState({ label = "불러오는 중입니다." }: { label?: string }) {
  return (
    <Card>
      <p className="text-sm font-bold text-slate-600">{label}</p>
    </Card>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <Card>
      <p className="text-sm font-bold text-slate-600">{label}</p>
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card>
      <p className="text-sm font-bold text-rose-700">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-3 min-h-10 rounded-md bg-rose-50 px-3 text-sm font-black text-rose-700">
          다시 시도
        </button>
      ) : null}
    </Card>
  );
}
