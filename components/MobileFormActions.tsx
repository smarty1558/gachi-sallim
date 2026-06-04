import { Check, X } from "lucide-react";

export function MobileFormActions({
  submitLabel = "저장",
  onCancel,
  sticky = true
}: {
  submitLabel?: string;
  onCancel: () => void;
  sticky?: boolean;
}) {
  return (
    <div
      className={`-mx-4 mt-5 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 ${
        sticky ? "sticky bottom-[4.75rem] z-30" : ""
      }`}
    >
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white text-base font-black text-slate-700 active:bg-slate-50"
        >
          <X aria-hidden="true" className="h-4 w-4" />
          취소
        </button>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-600 text-base font-black text-white active:bg-brand-700"
        >
          <Check aria-hidden="true" className="h-4 w-4" />
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
