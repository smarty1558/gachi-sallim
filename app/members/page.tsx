"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { Pencil } from "lucide-react";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { MobileFormActions } from "@/components/MobileFormActions";
import { PageHeader } from "@/components/PageHeader";
import { getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { Member } from "@/types";

interface MemberFormState {
  id: string | null;
  name: string;
  color: string;
  accountBank: string;
  accountNumber: string;
  isActive: boolean;
}

const colorOptions = ["#16a34a", "#2563eb", "#f97316", "#9333ea", "#dc2626", "#0891b2"];
const emptyForm: MemberFormState = {
  id: null,
  name: "",
  color: colorOptions[0],
  accountBank: "",
  accountNumber: "",
  isActive: true
};

export default function MembersPage() {
  const repository = useMemo(() => getMembersRepository(), []);
  const loadMembers = useCallback(() => repository.list(), [repository]);
  const { data: members, error, isLoading, reload } = useAsyncResource(loadMembers);
  const houseMembers = members ?? [];
  const [form, setForm] = useState<MemberFormState>(emptyForm);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  function openEditForm(member: Member) {
    setForm({
      id: member.id,
      name: member.name,
      color: member.color,
      accountBank: member.accountBank,
      accountNumber: member.accountNumber,
      isActive: true
    });
    setMutationError(null);
    setEditingMemberId(member.id);
  }

  function handleCancelEdit() {
    setEditingMemberId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.id) {
      return;
    }

    setMutationError(null);
    try {
      await repository.update(form.id, {
        name: form.name.trim(),
        color: form.color,
        accountBank: form.accountBank.trim(),
        accountNumber: form.accountNumber.trim(),
        isActive: true
      });
      setEditingMemberId(null);
      setForm(emptyForm);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "멤버를 저장하지 못했습니다.");
    }
  }

  return (
    <>
      <PageHeader title="멤버" description="같이 사는 4명의 이름, 색상, 정산 계좌를 관리합니다." />

      {mutationError ? (
        <div className="mb-4">
          <ErrorState message={mutationError} />
        </div>
      ) : null}

      {isLoading ? <LoadingState label="멤버를 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!isLoading && !error && houseMembers.length === 0 ? <EmptyState label="멤버가 없습니다. Supabase에서 reset-members.sql을 실행해 주세요." /> : null}

      <div className="space-y-3">
        {houseMembers.map((member) => (
          <Card key={member.id}>
            <div className="flex flex-col gap-3 xs:flex-row xs:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <MemberAvatar name={member.name} color={member.color} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-lg font-black text-ink">{member.name}</h2>
                  <p className="break-words text-sm leading-5 text-slate-600">
                    {member.accountBank || "은행 미입력"} · {member.accountNumber || "계좌 미입력"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openEditForm(member)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-500 active:bg-slate-100"
                aria-label={`${member.name} 수정`}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            {editingMemberId === member.id ? (
              <div className="mt-4 border-t border-slate-200 pt-4">
                <h2 className="mb-4 text-lg font-black text-ink">멤버 수정</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-bold text-slate-700">이름</span>
                    <input
                      className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      required
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-sm font-bold text-slate-700">은행</span>
                      <input
                        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                        value={form.accountBank}
                        onChange={(event) => setForm({ ...form, accountBank: event.target.value })}
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-bold text-slate-700">계좌번호</span>
                      <input
                        inputMode="numeric"
                        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                        value={form.accountNumber}
                        onChange={(event) => setForm({ ...form, accountNumber: event.target.value })}
                      />
                    </label>
                  </div>

                  <fieldset>
                    <legend className="text-sm font-bold text-slate-700">색상</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setForm({ ...form, color })}
                          className={`h-11 w-11 rounded-full ring-2 ${form.color === color ? "ring-ink" : "ring-transparent"}`}
                          style={{ backgroundColor: color }}
                          aria-label={`${color} 선택`}
                        />
                      ))}
                    </div>
                  </fieldset>

                  <MobileFormActions submitLabel="수정 저장" onCancel={handleCancelEdit} sticky={false} />
                </form>
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </>
  );
}
