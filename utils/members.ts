import type { Member } from "@/types";

export function getActiveMembers(members: Member[]) {
  return members.filter((member) => member.isActive);
}

export function getSelectableMembers(members: Member[], selectedIds: string[]) {
  const selected = new Set(selectedIds);
  return members.filter((member) => member.isActive || selected.has(member.id));
}

