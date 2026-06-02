"use client";

import type { Member } from "@/types";
import { MemberAvatar } from "@/components/MemberAvatar";

export function MemberChipSelector({
  members,
  selectedIds,
  onToggle,
  columns = 2
}: {
  members: Member[];
  selectedIds: string[];
  onToggle: (memberId: string) => void;
  columns?: 2 | 4;
}) {
  return (
    <div className={columns === 4 ? "grid grid-cols-2 gap-2 sm:grid-cols-4" : "grid grid-cols-2 gap-2"}>
      {members.map((member) => {
        const selected = selectedIds.includes(member.id);

        return (
          <button
            key={member.id}
            type="button"
            onClick={() => onToggle(member.id)}
            className={`flex min-h-12 items-center gap-2 rounded-md border px-3 text-sm font-bold ${
              selected ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <MemberAvatar name={member.name} color={member.color} size="sm" />
            <span className="truncate">{member.name}</span>
          </button>
        );
      })}
    </div>
  );
}
