"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { AmountRow } from "@/components/AmountRow";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { MemberChipSelector } from "@/components/MemberChipSelector";
import { MobileFormActions } from "@/components/MobileFormActions";
import { PageHeader } from "@/components/PageHeader";
import { ShareSplitEditor, type ShareInputMap } from "@/components/ShareSplitEditor";
import { currentMonth, currentYear, getExpensesRepository, getMembersRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { Expense, ExpenseCategory, Member } from "@/types";
import { filterByMonth } from "@/utils/monthlyRecords";
import { formatCurrency, formatDate } from "@/utils/format";
import { calculateExpenseShares, getExpenseTotal } from "@/utils/settlement";

interface ExpenseFormState {
  id: string | null;
  updatedAt?: string;
  date: string;
  title: string;
  amount: string;
  paidBy: string;
  category: ExpenseCategory;
  memo: string;
  participantIds: string[];
  shareInputs: ShareInputMap;
}

const today = new Date().toISOString().slice(0, 10);
const emptyMembers: Member[] = [];
const emptyExpenses: Expense[] = [];
const categoryOptions: { value: ExpenseCategory; label: string }[] = [
  { value: "utility", label: "공과금" },
  { value: "shared_item", label: "공용물품" },
  { value: "grocery", label: "장보기" },
  { value: "repair", label: "수리" },
  { value: "car", label: "차량" },
  { value: "etc", label: "기타" }
];

export default function ExpensesPage() {
  const expensesRepository = useMemo(() => getExpensesRepository(), []);
  const membersRepository = useMemo(() => getMembersRepository(), []);
  const load = useCallback(async () => {
    const [expenses, members] = await Promise.all([expensesRepository.list(), membersRepository.list()]);
    return { expenses, members };
  }, [expensesRepository, membersRepository]);
  const { data, error, isLoading, reload } = useAsyncResource(load);
  const members = data?.members ?? emptyMembers;
  const expenses = data?.expenses ?? emptyExpenses;
  const emptyForm = useMemo(() => createEmptyForm(members), [members]);
  const [form, setForm] = useState<ExpenseFormState>(() => createEmptyForm([]));
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const filteredExpenses = useMemo(
    () => filterByMonth(expenses, selectedYear, selectedMonth).sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, selectedMonth, selectedYear]
  );
  const previewExpense = useMemo(() => toExpense(form), [form]);
  const previewShares = calculateExpenseShares(previewExpense);

  function openCreateForm() {
    setForm({ ...emptyForm, date: today });
    setMutationError(null);
    setEditingExpenseId(null);
    setIsCreateFormOpen(true);
  }

  function openEditForm(expense: Expense) {
    setForm({
      id: expense.id,
      updatedAt: expense.updatedAt,
      date: expense.date,
      title: expense.title,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
      category: expense.category,
      memo: expense.memo ?? "",
      participantIds: expense.participants.map((participant) => participant.memberId),
      shareInputs: Object.fromEntries(
        expense.participants.map((participant) => [
          participant.memberId,
          {
            shareType: participant.shareType,
            value: participant.shareType === "fixed" ? String(participant.amount ?? "") : participant.shareType === "ratio" ? String(participant.ratio ?? "") : ""
          }
        ])
      )
    });
    setMutationError(null);
    setIsCreateFormOpen(false);
    setEditingExpenseId(expense.id);
  }

  function handleCancelCreate() {
    setIsCreateFormOpen(false);
    setForm(emptyForm);
  }

  function handleCancelEdit() {
    setEditingExpenseId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError(null);

    try {
      const nextExpense = toExpense(form);
      if (form.id) {
        await expensesRepository.update(form.id, nextExpense);
      } else {
        await expensesRepository.create(nextExpense);
      }
      setIsCreateFormOpen(false);
      setEditingExpenseId(null);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "비용을 저장하지 못했습니다.");
    }
  }

  async function deleteExpense(expenseId: string) {
    setMutationError(null);

    try {
      await expensesRepository.softDelete(expenseId);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "비용을 삭제하지 못했습니다.");
    }
  }

  function toggleParticipant(memberId: string) {
    setForm((current) => {
      const selected = current.participantIds.includes(memberId);
      const participantIds = selected ? current.participantIds.filter((id) => id !== memberId) : [...current.participantIds, memberId];

      return {
        ...current,
        participantIds: participantIds.length > 0 ? participantIds : [memberId],
        shareInputs: {
          ...current.shareInputs,
          [memberId]: current.shareInputs[memberId] ?? { shareType: "equal", value: "" }
        }
      };
    });
  }

  function selectAllParticipants() {
    setForm((current) => ({
      ...current,
      participantIds: members.map((member) => member.id),
      shareInputs: {
        ...Object.fromEntries(members.map((member) => [member.id, current.shareInputs[member.id] ?? { shareType: "equal", value: "" }])),
        ...current.shareInputs
      }
    }));
  }

  return (
    <>
      <PageHeader
        title="비용"
        description="공과금, 장보기, 수리비를 기록하고 월별 이전 기록을 확인합니다."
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

      {mutationError ? (
        <div className="mb-4">
          <ErrorState message={mutationError} />
        </div>
      ) : null}

      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-3">
          <MonthSelect label="연도" value={selectedYear} onChange={setSelectedYear} values={[2025, 2026, 2027]} suffix="년" />
          <MonthSelect label="월" value={selectedMonth} onChange={setSelectedMonth} values={Array.from({ length: 12 }, (_, index) => index + 1)} suffix="월" />
        </div>
      </Card>

      <Card className="mb-4">
        <AmountRow label={`${selectedYear}.${String(selectedMonth).padStart(2, "0")} 비용 합계`} amount={getExpenseTotal(filteredExpenses)} strong />
      </Card>

      {isCreateFormOpen ? (
        <Card className="mb-5">
          <h2 className="mb-4 text-lg font-black text-ink">비용 추가</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">제목</span>
              <input
                className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">날짜</span>
                <input
                  type="date"
                  className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-slate-700">금액</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                  value={form.amount}
                  onChange={(event) => setForm({ ...form, amount: event.target.value })}
                  required
                />
              </label>
            </div>

            <fieldset>
              <legend className="text-sm font-bold text-slate-700">분류</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 xs:grid-cols-3">
                {categoryOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, category: option.value })}
                    className={`min-h-11 rounded-md border px-2 text-sm font-black ${
                      form.category === option.value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <SelectMember label="결제자" members={members} value={form.paidBy} onChange={(paidBy) => setForm({ ...form, paidBy })} />

            <fieldset>
              <div className="mb-2 flex items-center justify-between">
                <legend className="text-sm font-bold text-slate-700">참여자</legend>
                <button
                  type="button"
                  onClick={selectAllParticipants}
                  className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm font-black text-brand-700 active:bg-brand-50"
                >
                  <Users aria-hidden="true" className="h-4 w-4" />
                  전체 선택
                </button>
              </div>
              <MemberChipSelector members={members} selectedIds={form.participantIds} onToggle={toggleParticipant} />
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-700">분담 방식</legend>
              <ShareSplitEditor
                members={members}
                selectedIds={form.participantIds}
                shares={form.shareInputs}
                onChange={(memberId, input) => setForm({ ...form, shareInputs: { ...form.shareInputs, [memberId]: input } })}
              />
            </fieldset>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">메모</span>
              <textarea
                className="mt-1 min-h-20 w-full rounded-md border border-slate-200 px-3 py-2 text-base"
                value={form.memo}
                onChange={(event) => setForm({ ...form, memo: event.target.value })}
              />
            </label>

            <div className="rounded-md bg-slate-50 p-3">
              <AmountRow label="미리보기 합계" amount={Number(form.amount) || 0} strong />
              <div className="mt-3 flex flex-wrap gap-2">
                {previewShares.map((share) => {
                  const member = members.find((item) => item.id === share.memberId);

                  return (
                    <span key={share.memberId} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                      {member?.name} {formatCurrency(share.amount)}
                    </span>
                  );
                })}
              </div>
            </div>

            <MobileFormActions submitLabel="비용 저장" onCancel={handleCancelCreate} />
          </form>
        </Card>
      ) : null}

      {isLoading ? <LoadingState label="비용을 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!isLoading && !error && filteredExpenses.length === 0 ? <EmptyState label="선택한 달의 비용 기록이 없습니다." /> : null}

      <div className="space-y-3">
        {filteredExpenses.map((expense) => {
          const payer = members.find((member) => member.id === expense.paidBy);
          const category = categoryOptions.find((option) => option.value === expense.category);

          return (
            <Card key={expense.id}>
              <div className="flex flex-col gap-3 xs:flex-row xs:items-start">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {payer ? <MemberAvatar name={payer.name} color={payer.color} /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-black text-ink">{expense.title}</p>
                        <p className="break-words text-sm leading-5 text-slate-600">
                          {category?.label} · {formatDate(expense.date)} · {payer?.name} 결제
                        </p>
                      </div>
                      <p className="shrink-0 font-black tabular-nums text-ink">{formatCurrency(expense.amount)}</p>
                    </div>
                    {expense.memo ? <p className="mt-3 break-words rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">{expense.memo}</p> : null}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 xs:flex xs:shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(expense)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-500 active:bg-slate-100"
                    aria-label={`${expense.title} 수정`}
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteExpense(expense.id)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-rose-600 active:bg-rose-50"
                    aria-label={`${expense.title} 삭제`}
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {editingExpenseId === expense.id ? (
                <div className="mt-4 border-t border-slate-200 pt-4">
                  <h2 className="mb-4 text-lg font-black text-ink">비용 수정</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="block">
                      <span className="text-sm font-bold text-slate-700">제목</span>
                      <input
                        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                        value={form.title}
                        onChange={(event) => setForm({ ...form, title: event.target.value })}
                        required
                      />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-sm font-bold text-slate-700">날짜</span>
                        <input
                          type="date"
                          className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                          value={form.date}
                          onChange={(event) => setForm({ ...form, date: event.target.value })}
                          required
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm font-bold text-slate-700">금액</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                          value={form.amount}
                          onChange={(event) => setForm({ ...form, amount: event.target.value })}
                          required
                        />
                      </label>
                    </div>

                    <fieldset>
                      <legend className="text-sm font-bold text-slate-700">분류</legend>
                      <div className="mt-2 grid grid-cols-2 gap-2 xs:grid-cols-3">
                        {categoryOptions.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setForm({ ...form, category: option.value })}
                            className={`min-h-11 rounded-md border px-2 text-sm font-black ${
                              form.category === option.value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-600"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <SelectMember label="결제자" members={members} value={form.paidBy} onChange={(paidBy) => setForm({ ...form, paidBy })} />

                    <fieldset>
                      <div className="mb-2 flex items-center justify-between">
                        <legend className="text-sm font-bold text-slate-700">참여자</legend>
                        <button
                          type="button"
                          onClick={selectAllParticipants}
                          className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm font-black text-brand-700 active:bg-brand-50"
                        >
                          <Users aria-hidden="true" className="h-4 w-4" />
                          전체 선택
                        </button>
                      </div>
                      <MemberChipSelector members={members} selectedIds={form.participantIds} onToggle={toggleParticipant} />
                    </fieldset>

                    <fieldset>
                      <legend className="mb-2 text-sm font-bold text-slate-700">분담 방식</legend>
                      <ShareSplitEditor
                        members={members}
                        selectedIds={form.participantIds}
                        shares={form.shareInputs}
                        onChange={(memberId, input) => setForm({ ...form, shareInputs: { ...form.shareInputs, [memberId]: input } })}
                      />
                    </fieldset>

                    <label className="block">
                      <span className="text-sm font-bold text-slate-700">메모</span>
                      <textarea
                        className="mt-1 min-h-20 w-full rounded-md border border-slate-200 px-3 py-2 text-base"
                        value={form.memo}
                        onChange={(event) => setForm({ ...form, memo: event.target.value })}
                      />
                    </label>

                    <div className="rounded-md bg-slate-50 p-3">
                      <AmountRow label="미리보기 합계" amount={Number(form.amount) || 0} strong />
                      <div className="mt-3 flex flex-wrap gap-2">
                        {previewShares.map((share) => {
                          const member = members.find((item) => item.id === share.memberId);

                          return (
                            <span key={share.memberId} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                              {member?.name} {formatCurrency(share.amount)}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <MobileFormActions submitLabel="수정 저장" onCancel={handleCancelEdit} sticky={false} />
                  </form>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </>
  );
}

function MonthSelect({
  label,
  value,
  values,
  suffix,
  onChange
}: {
  label: string;
  value: number;
  values: number[];
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-slate-500">{label}</span>
      <select
        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base font-bold text-ink"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {values.map((item) => (
          <option key={item} value={item}>
            {item}
            {suffix}
          </option>
        ))}
      </select>
    </label>
  );
}

function SelectMember({ label, members, value, onChange }: { label: string; members: Member[]; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <select
        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function createEmptyForm(members: Member[]): ExpenseFormState {
  return {
    id: null,
    updatedAt: undefined,
    date: today,
    title: "",
    amount: "",
    paidBy: members[0]?.id ?? "",
    category: "grocery",
    memo: "",
    participantIds: members.map((member) => member.id),
    shareInputs: Object.fromEntries(members.map((member) => [member.id, { shareType: "equal", value: "" }]))
  };
}

function toExpense(form: ExpenseFormState): Expense {
  return {
    id: form.id ?? "",
    updatedAt: form.updatedAt,
    date: form.date || today,
    title: form.title.trim() || "새 비용",
    amount: Number(form.amount) || 0,
    paidBy: form.paidBy,
    category: form.category,
    memo: form.memo.trim() ? form.memo.trim() : null,
    participants: form.participantIds.map((memberId) => {
      const input = form.shareInputs[memberId] ?? { shareType: "equal", value: "" };

      return {
        memberId,
        shareType: input.shareType,
        amount: input.shareType === "fixed" ? Number(input.value) || 0 : null,
        ratio: input.shareType === "ratio" ? Number(input.value) || 0 : null
      };
    })
  };
}
