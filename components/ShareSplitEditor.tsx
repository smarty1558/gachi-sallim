import type { ExpenseShareType, Member } from "@/types";

export interface ShareInputState {
  shareType: ExpenseShareType;
  value: string;
}

export type ShareInputMap = Record<string, ShareInputState>;

export function ShareSplitEditor({
  members,
  selectedIds,
  shares,
  onChange
}: {
  members: Member[];
  selectedIds: string[];
  shares: ShareInputMap;
  onChange: (memberId: string, input: ShareInputState) => void;
}) {
  const selectedMembers = members.filter((member) => selectedIds.includes(member.id));

  if (selectedMembers.length === 0) {
    return <p className="rounded-md bg-slate-50 p-3 text-sm font-bold text-slate-500">분담자를 선택하세요.</p>;
  }

  return (
    <div className="space-y-2">
      {selectedMembers.map((member) => {
        const input = shares[member.id] ?? { shareType: "equal", value: "" };

        return (
          <div key={member.id} className="rounded-md border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: member.color }} />
                <span className="truncate text-sm font-black text-ink">{member.name}</span>
              </div>
              <div className="grid shrink-0 grid-cols-3 gap-1">
                {shareTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onChange(member.id, {
                        shareType: option.value,
                        value: option.value === "equal" ? "" : input.value
                      })
                    }
                    className={`min-h-9 rounded-md border px-2 text-xs font-black ${
                      input.shareType === option.value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {input.shareType !== "equal" ? (
              <div className="flex min-h-11 items-center rounded-md border border-slate-200 bg-white">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  className="min-h-10 min-w-0 flex-1 rounded-md px-3 text-base outline-none"
                  value={input.value}
                  onChange={(event) => onChange(member.id, { ...input, value: event.target.value })}
                  placeholder={input.shareType === "fixed" ? "직접 금액" : "퍼센트"}
                />
                <span className="pr-3 text-xs font-bold text-slate-500">{input.shareType === "fixed" ? "원" : "%"}</span>
              </div>
            ) : (
              <p className="rounded-md bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">남은 금액을 균등 분담</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

const shareTypeOptions: { value: ExpenseShareType; label: string }[] = [
  { value: "equal", label: "균등" },
  { value: "fixed", label: "금액" },
  { value: "ratio", label: "%" }
];
