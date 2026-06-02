import { describe, expect, it } from "vitest";
import type { Member } from "@/types";
import { getActiveMembers, getSelectableMembers } from "./members";

const members: Member[] = [
  {
    id: "m1",
    name: "민수",
    color: "#16a34a",
    accountBank: "",
    accountNumber: "",
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "m2",
    name: "지윤",
    color: "#2563eb",
    accountBank: "",
    accountNumber: "",
    isActive: false,
    createdAt: "2026-01-01T00:00:00.000Z"
  }
];

describe("member helpers", () => {
  it("hides inactive members from normal selection", () => {
    expect(getActiveMembers(members).map((member) => member.id)).toEqual(["m1"]);
  });

  it("keeps an inactive member visible when an old record already uses them", () => {
    expect(getSelectableMembers(members, ["m2"]).map((member) => member.id)).toEqual(["m1", "m2"]);
  });
});

