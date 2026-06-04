"use client";

import { Dispatch, FormEvent, SetStateAction, useCallback, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { AmountRow } from "@/components/AmountRow";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MemberAvatar } from "@/components/MemberAvatar";
import { MemberChipSelector } from "@/components/MemberChipSelector";
import { MobileFormActions } from "@/components/MobileFormActions";
import { PageHeader } from "@/components/PageHeader";
import { ShareSplitEditor, type ShareInputMap } from "@/components/ShareSplitEditor";
import { currentMonth, currentYear, getCarTripsRepository, getMembersRepository, getSettingsRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { CarTrip, HouseSettings, Member } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";
import { calculateCarTripShares, getCarTripAmount, getCarTripCostPerKm, getCarTripFuelCost, type ExpenseShare } from "@/utils/settlement";

interface CarTripFormState {
  id: string | null;
  updatedAt?: string;
  date: string;
  title: string;
  driverId: string;
  paidBy: string;
  distanceKm: string;
  fuelPricePerLiter: string;
  fuelEfficiencyKmPerLiter: string;
  parkingFee: string;
  tollFee: string;
  extraFee: string;
  passengerIds: string[];
  shareInputs: ShareInputMap;
  memo: string;
}

const today = new Date().toISOString().slice(0, 10);
const emptyTrips: CarTrip[] = [];
const emptyMembers: Member[] = [];

export default function CarTripsPage() {
  const tripsRepository = useMemo(() => getCarTripsRepository(), []);
  const membersRepository = useMemo(() => getMembersRepository(), []);
  const settingsRepository = useMemo(() => getSettingsRepository(), []);
  const load = useCallback(async () => {
    const [trips, members, settings] = await Promise.all([tripsRepository.list(), membersRepository.list(), settingsRepository.get()]);
    return { trips, members, settings };
  }, [membersRepository, settingsRepository, tripsRepository]);
  const { data, error, isLoading, reload } = useAsyncResource(load);
  const trips = data?.trips ?? emptyTrips;
  const members = data?.members ?? emptyMembers;
  const settings = data?.settings ?? null;
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [form, setForm] = useState<CarTripFormState>(() => createEmptyForm([], null));
  const [mutationError, setMutationError] = useState<string | null>(null);

  const filteredTrips = useMemo(
    () => trips.filter((trip) => isInMonth(trip.date, selectedYear, selectedMonth)).sort((a, b) => b.date.localeCompare(a.date)),
    [trips, selectedMonth, selectedYear]
  );
  const monthlyTotal = filteredTrips.reduce((total, trip) => total + getCarTripAmount(trip), 0);
  const previewTrip = toCarTrip(form);
  const previewTotal = getCarTripAmount(previewTrip);
  const previewFuelCost = getCarTripFuelCost(previewTrip);
  const previewCostPerKm = getCarTripCostPerKm(previewTrip);
  const previewShares = calculateCarTripShares(previewTrip);

  function openCreateForm() {
    setForm(createEmptyForm(members, settings));
    setMutationError(null);
    setEditingTripId(null);
    setIsCreateFormOpen(true);
  }

  function openEditForm(trip: CarTrip) {
    setForm({
      id: trip.id,
      updatedAt: trip.updatedAt,
      date: trip.date,
      title: trip.title,
      driverId: trip.driverId,
      paidBy: trip.paidBy,
      distanceKm: String(trip.distanceKm),
      fuelPricePerLiter: String(trip.fuelPricePerLiter),
      fuelEfficiencyKmPerLiter: String(trip.fuelEfficiencyKmPerLiter),
      parkingFee: String(trip.parkingFee),
      tollFee: String(trip.tollFee),
      extraFee: String(trip.extraFee),
      passengerIds: trip.passengers.map((passenger) => passenger.memberId),
      shareInputs: Object.fromEntries(
        trip.passengers.map((passenger) => [
          passenger.memberId,
          {
            shareType: passenger.shareType,
            value: passenger.shareType === "fixed" ? String(passenger.amount ?? "") : passenger.shareType === "ratio" ? String(passenger.ratio ?? "") : ""
          }
        ])
      ),
      memo: trip.memo ?? ""
    });
    setMutationError(null);
    setIsCreateFormOpen(false);
    setEditingTripId(trip.id);
  }

  function handleCancelCreate() {
    setIsCreateFormOpen(false);
    setForm(createEmptyForm(members, settings));
  }

  function handleCancelEdit() {
    setEditingTripId(null);
    setForm(createEmptyForm(members, settings));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError(null);

    try {
      const nextTrip = toCarTrip(form);
      if (form.id) {
        await tripsRepository.update(form.id, nextTrip);
      } else {
        await tripsRepository.create(nextTrip);
      }
      setIsCreateFormOpen(false);
      setEditingTripId(null);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "차량 기록을 저장하지 못했습니다.");
    }
  }

  async function deleteTrip(tripId: string) {
    setMutationError(null);

    try {
      await tripsRepository.softDelete(tripId);
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "차량 기록을 삭제하지 못했습니다.");
    }
  }

  function togglePassenger(memberId: string) {
    setForm((current) => {
      const hasPassenger = current.passengerIds.includes(memberId);
      const passengerIds = hasPassenger ? current.passengerIds.filter((id) => id !== memberId) : [...current.passengerIds, memberId];

      return {
        ...current,
        passengerIds: passengerIds.length > 0 ? passengerIds : [memberId],
        shareInputs: {
          ...current.shareInputs,
          [memberId]: current.shareInputs[memberId] ?? { shareType: "equal", value: "" }
        }
      };
    });
  }

  function selectAllPassengers() {
    setForm((current) => ({
      ...current,
      passengerIds: members.map((member) => member.id),
      shareInputs: {
        ...Object.fromEntries(members.map((member) => [member.id, current.shareInputs[member.id] ?? { shareType: "equal", value: "" }])),
        ...current.shareInputs
      }
    }));
  }

  return (
    <>
      <PageHeader
        title="차량비"
        description="유가와 연비로 주행비를 계산하고 탑승자별로 나눕니다."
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
        <AmountRow label={`${selectedYear}.${String(selectedMonth).padStart(2, "0")} 차량비 합계`} amount={monthlyTotal} strong />
      </Card>

      {isCreateFormOpen ? (
        <Card className="mb-5">
          <h2 className="mb-4 text-lg font-black text-ink">차량 기록 추가</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField label="제목" value={form.title} onChange={(title) => setForm({ ...form, title })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <DateField value={form.date} onChange={(date) => setForm({ ...form, date })} />
              <NumberField label="주행거리" suffix="km" value={form.distanceKm} onChange={(distanceKm) => setForm({ ...form, distanceKm })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label="유가" suffix="원/L" value={form.fuelPricePerLiter} onChange={(fuelPricePerLiter) => setForm({ ...form, fuelPricePerLiter })} />
              <NumberField label="연비" suffix="km/L" value={form.fuelEfficiencyKmPerLiter} onChange={(fuelEfficiencyKmPerLiter) => setForm({ ...form, fuelEfficiencyKmPerLiter })} />
            </div>
            <div className="rounded-md bg-brand-50 p-3">
              <AmountRow label="km당 비용" amount={Math.round(previewCostPerKm)} />
              <AmountRow label="예상 유류비" amount={Math.round(previewFuelCost)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectMember label="운전자" members={members} value={form.driverId} onChange={(driverId) => setForm({ ...form, driverId })} />
              <SelectMember label="결제자" members={members} value={form.paidBy} onChange={(paidBy) => setForm({ ...form, paidBy })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <NumberField label="주차비" value={form.parkingFee} onChange={(parkingFee) => setForm({ ...form, parkingFee })} />
              <NumberField label="통행료" value={form.tollFee} onChange={(tollFee) => setForm({ ...form, tollFee })} />
              <NumberField label="기타" value={form.extraFee} onChange={(extraFee) => setForm({ ...form, extraFee })} />
            </div>
            <fieldset>
              <div className="mb-2 flex items-center justify-between">
                <legend className="text-sm font-bold text-slate-700">탑승자</legend>
                <button
                  type="button"
                  onClick={selectAllPassengers}
                  className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm font-black text-brand-700 active:bg-brand-50"
                >
                  <Users aria-hidden="true" className="h-4 w-4" />
                  전체 탑승
                </button>
              </div>
              <MemberChipSelector members={members} selectedIds={form.passengerIds} onToggle={togglePassenger} />
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-700">분담 방식</legend>
              <ShareSplitEditor
                members={members}
                selectedIds={form.passengerIds}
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
              <AmountRow label="미리보기 합계" amount={previewTotal} strong />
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
            <MobileFormActions submitLabel="기록 저장" onCancel={handleCancelCreate} />
          </form>
        </Card>
      ) : null}

      {isLoading ? <LoadingState label="차량 기록을 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!isLoading && !error && filteredTrips.length === 0 ? <EmptyState label="선택한 달의 차량 기록이 없습니다." /> : null}

      <div className="space-y-3">
        {filteredTrips.map((trip) => (
          <CarTripCard
            key={trip.id}
            trip={trip}
            members={members}
            isEditing={editingTripId === trip.id}
            form={form}
            setForm={setForm}
            previewTotal={previewTotal}
            previewFuelCost={previewFuelCost}
            previewCostPerKm={previewCostPerKm}
            previewShares={previewShares}
            onEdit={() => openEditForm(trip)}
            onDelete={() => deleteTrip(trip.id)}
            onSubmit={handleSubmit}
            onCancelEdit={handleCancelEdit}
            onTogglePassenger={togglePassenger}
            onSelectAllPassengers={selectAllPassengers}
          />
        ))}
      </div>
    </>
  );
}

function CarTripCard({
  trip,
  members,
  isEditing,
  form,
  setForm,
  previewTotal,
  previewFuelCost,
  previewCostPerKm,
  previewShares,
  onEdit,
  onDelete,
  onSubmit,
  onCancelEdit,
  onTogglePassenger,
  onSelectAllPassengers
}: {
  trip: CarTrip;
  members: Member[];
  isEditing: boolean;
  form: CarTripFormState;
  setForm: Dispatch<SetStateAction<CarTripFormState>>;
  previewTotal: number;
  previewFuelCost: number;
  previewCostPerKm: number;
  previewShares: ExpenseShare[];
  onEdit: () => void;
  onDelete: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancelEdit: () => void;
  onTogglePassenger: (memberId: string) => void;
  onSelectAllPassengers: () => void;
}) {
  const driver = members.find((member) => member.id === trip.driverId);
  const payer = members.find((member) => member.id === trip.paidBy);
  const total = getCarTripAmount(trip);

  return (
    <Card>
      <div className="mb-4 flex flex-col gap-3 xs:flex-row xs:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {driver ? <MemberAvatar name={driver.name} color={driver.color} /> : null}
          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="min-w-0">
                <h2 className="break-words font-black text-ink">{trip.title}</h2>
                <p className="break-words text-sm leading-5 text-slate-600">
                  {formatDate(trip.date)} · {driver?.name} 운전 · {payer?.name} 결제
                </p>
              </div>
              <p className="shrink-0 font-black tabular-nums text-ink">{formatCurrency(total)}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 xs:flex xs:shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-black text-slate-700 active:bg-slate-50"
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
            수정
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-rose-200 px-3 text-sm font-black text-rose-700 active:bg-rose-50"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            삭제
          </button>
        </div>
      </div>
      {isEditing ? (
        <div className="border-t border-slate-200 pt-4">
          <h2 className="mb-4 text-lg font-black text-ink">차량 기록 수정</h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <TextField label="제목" value={form.title} onChange={(title) => setForm({ ...form, title })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <DateField value={form.date} onChange={(date) => setForm({ ...form, date })} />
              <NumberField label="주행거리" suffix="km" value={form.distanceKm} onChange={(distanceKm) => setForm({ ...form, distanceKm })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label="유가" suffix="원/L" value={form.fuelPricePerLiter} onChange={(fuelPricePerLiter) => setForm({ ...form, fuelPricePerLiter })} />
              <NumberField label="연비" suffix="km/L" value={form.fuelEfficiencyKmPerLiter} onChange={(fuelEfficiencyKmPerLiter) => setForm({ ...form, fuelEfficiencyKmPerLiter })} />
            </div>
            <div className="rounded-md bg-brand-50 p-3">
              <AmountRow label="km당 비용" amount={Math.round(previewCostPerKm)} />
              <AmountRow label="예상 유류비" amount={Math.round(previewFuelCost)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectMember label="운전자" members={members} value={form.driverId} onChange={(driverId) => setForm({ ...form, driverId })} />
              <SelectMember label="결제자" members={members} value={form.paidBy} onChange={(paidBy) => setForm({ ...form, paidBy })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <NumberField label="주차비" value={form.parkingFee} onChange={(parkingFee) => setForm({ ...form, parkingFee })} />
              <NumberField label="통행료" value={form.tollFee} onChange={(tollFee) => setForm({ ...form, tollFee })} />
              <NumberField label="기타" value={form.extraFee} onChange={(extraFee) => setForm({ ...form, extraFee })} />
            </div>
            <fieldset>
              <div className="mb-2 flex items-center justify-between">
                <legend className="text-sm font-bold text-slate-700">탑승자</legend>
                <button
                  type="button"
                  onClick={onSelectAllPassengers}
                  className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm font-black text-brand-700 active:bg-brand-50"
                >
                  <Users aria-hidden="true" className="h-4 w-4" />
                  전체 탑승
                </button>
              </div>
              <MemberChipSelector members={members} selectedIds={form.passengerIds} onToggle={onTogglePassenger} />
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-700">분담 방식</legend>
              <ShareSplitEditor
                members={members}
                selectedIds={form.passengerIds}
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
              <AmountRow label="미리보기 합계" amount={previewTotal} strong />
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
            <MobileFormActions submitLabel="수정 저장" onCancel={onCancelEdit} sticky={false} />
          </form>
        </div>
      ) : null}
    </Card>
  );
}

function MonthSelect({ label, value, values, suffix, onChange }: { label: string; value: number; values: number[]; suffix: string; onChange: (value: number) => void }) {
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

function DateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">날짜</span>
      <input
        type="date"
        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
    </label>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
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

function NumberField({ label, suffix, value, onChange }: { label: string; suffix?: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <div className="mt-1 flex min-h-11 items-center rounded-md border border-slate-200 bg-white">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          className="min-h-10 min-w-0 flex-1 rounded-md px-3 text-base outline-none"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
        />
        {suffix ? <span className="pr-3 text-xs font-bold text-slate-500">{suffix}</span> : null}
      </div>
    </label>
  );
}

function createEmptyForm(members: Member[], settings: HouseSettings | null): CarTripFormState {
  return {
    id: null,
    updatedAt: undefined,
    date: today,
    title: "",
    driverId: members[0]?.id ?? "",
    paidBy: members[0]?.id ?? "",
    distanceKm: "",
    fuelPricePerLiter: String(settings?.defaultFuelPricePerLiter ?? 1800),
    fuelEfficiencyKmPerLiter: String(settings?.defaultFuelEfficiencyKmPerLiter ?? 12),
    parkingFee: "0",
    tollFee: "0",
    extraFee: "0",
    passengerIds: members.map((member) => member.id),
    shareInputs: Object.fromEntries(members.map((member) => [member.id, { shareType: "equal", value: "" }])),
    memo: ""
  };
}

function toCarTrip(form: CarTripFormState): CarTrip {
  return {
    id: form.id ?? "",
    updatedAt: form.updatedAt,
    date: form.date || today,
    title: form.title.trim() || "새 차량 기록",
    driverId: form.driverId,
    paidBy: form.paidBy,
    distanceKm: toNumber(form.distanceKm),
    fuelPricePerLiter: toNumber(form.fuelPricePerLiter),
    fuelEfficiencyKmPerLiter: toNumber(form.fuelEfficiencyKmPerLiter) || 1,
    parkingFee: toNumber(form.parkingFee),
    tollFee: toNumber(form.tollFee),
    extraFee: toNumber(form.extraFee),
    passengers: form.passengerIds.map((memberId) => {
      const input = form.shareInputs[memberId] ?? { shareType: "equal", value: "" };

      return {
        memberId,
        shareType: input.shareType,
        amount: input.shareType === "fixed" ? Number(input.value) || 0 : null,
        ratio: input.shareType === "ratio" ? Number(input.value) || 0 : null
      };
    }),
    memo: form.memo.trim() ? form.memo.trim() : null
  };
}

function toNumber(value: string) {
  return Number(value) || 0;
}

function isInMonth(dateString: string, year: number, month: number) {
  const date = new Date(dateString);
  return date.getFullYear() === year && date.getMonth() + 1 === month;
}
