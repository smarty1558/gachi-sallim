"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { MobileFormActions } from "@/components/MobileFormActions";
import { PageHeader } from "@/components/PageHeader";
import { getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { Member } from "@/types";
import { getActiveMembers } from "@/utils/members";

interface MemberFormState {
  id: string | null;
  name: string;
  color: string;
  accountBank: string;
  accountNumber: string;
  isActive: boolean;
}

const colorOptions = ["#16a34a", "#2563eb", "#f97316", "#9333ea", "#dc2626", "#0891b2"];
const emptyForm: MemberFormState = { id: null, name: "", color: colorOptions[0], accountBank: "", accountNumber: "", isActive: true };

export default function MembersPage() {
  const repository = useMemo(() => getMembersRepository(), []);
  const loadMembers = useCallback(() => repository.list(), [repository]);
  const { data: members, error, isLoading, reload } = useAsyncResource(loadMembers);
  const [form, setForm] = useState<MemberFormState>(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [deletingMemberIds, setDeletingMemberIds] = useState<string[]>([]);
  const activeMembers = getActiveMembers(members ?? []).filter((member) => !deletingMemberIds.includes(member.id));

  function openCreateForm() {
    setForm(emptyForm);
    setMutationError(null);
    setIsFormOpen(true);
  }

  function openEditForm(member: Member) {
    setForm({
      id: member.id,
      name: member.name,
      color: member.color,
      accountBank: member.accountBank,
      accountNumber: member.accountNumber,
      isActive: member.isActive
    });
    setMutationError(null);
    setIsFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError(null);
    try {
      const input = {
        name: form.name.trim(),
        color: form.color,
        accountBank: form.accountBank.trim(),
        accountNumber: form.accountNumber.trim(),
        isActive: form.isActive
      };
      if (form.id) {
        await repository.update(form.id, input);
      } else {
        await repository.create(input);
      }
      setIsFormOpen(false);
      setForm(emptyForm);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "멤버를 저장하지 못했습니다.");
    }
  }

  async function deactivateMember(memberId: string) {
    setMutationError(null);
    setDeletingMemberIds((current) => [...current, memberId]);
    try {
      await repository.deactivate(memberId);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "멤버를 비활성화하지 못했습니다.");
    }
    setDeletingMemberIds((current) => current.filter((id) => id !== memberId));
  }

  return (
    <>
      <PageHeader
        title="멤버"
        description="함께 사는 멤버와 정산 계좌 정보를 관리합니다."
        action={
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand-600 px-3 text-sm font-black text-white active:bg-brand-700"
          >
            <Plus aria-hidden="true" className="mr-1 h-4 w-4" />
            추가
          </button>
        }
      />

      {mutationError ? <div className="mb-4"><ErrorState message={mutationError} /></div> : null}

      {isFormOpen ? (
        <Card className="mb-5">
          <h2 className="mb-4 text-lg font-black text-ink">{form.id ? "멤버 수정" : "멤버 추가"}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">이름</span>
              <input className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">은행</span>
                <input className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base" value={form.accountBank} onChange={(event) => setForm({ ...form, accountBank: event.target.value })} required />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-slate-700">계좌번호</span>
                <input inputMode="numeric" className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base" value={form.accountNumber} onChange={(event) => setForm({ ...form, accountNumber: event.target.value })} required />
              </label>
            </div>

            <fieldset>
              <legend className="text-sm font-bold text-slate-700">색상</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button key={color} type="button" onClick={() => setForm({ ...form, color })} className={`h-11 w-11 rounded-full ring-2 ${form.color === color ? "ring-ink" : "ring-transparent"}`} style={{ backgroundColor: color }} aria-label={`${color} 선택`} />
                ))}
              </div>
            </fieldset>

            <label className="flex min-h-12 items-center justify-between rounded-md border border-slate-200 px-3">
              <span className="text-sm font-bold text-slate-700">활성 멤버</span>
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-6 w-6 accent-brand-600" />
            </label>

            <MobileFormActions submitLabel={form.id ? "수정 저장" : "멤버 저장"} onCancel={() => setIsFormOpen(false)} />
          </form>
        </Card>
      ) : null}

      {isLoading ? <LoadingState label="멤버를 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!isLoading && !error && activeMembers.length === 0 ? <EmptyState label="등록된 멤버가 없습니다." /> : null}

      <div className="space-y-3">
        {activeMembers.map((member) => (
          <Card key={member.id}>
            <div className="flex items-center gap-3">
              <MemberAvatar name={member.name} color={member.color} size="lg" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-black text-ink">{member.name}</h2>
                <p className="text-sm text-slate-600">{member.accountBank} · {member.accountNumber}</p>
              </div>
              <button type="button" onClick={() => openEditForm(member)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-500 active:bg-slate-100" aria-label={`${member.name} 수정`}>
                <Pencil aria-hidden="true" className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => deactivateMember(member.id)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-rose-600 active:bg-rose-50" aria-label={`${member.name} 삭제`}>
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
