"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/DataState";
import { MobileFormActions } from "@/components/MobileFormActions";
import { PageHeader } from "@/components/PageHeader";
import { currentMonthLabel, getSettingsRepository } from "@/lib/repositories";
import { useAsyncResource } from "@/lib/useAsyncResource";
import type { HouseSettings } from "@/types";

interface SettingsFormState {
  houseName: string;
  defaultFuelPricePerLiter: string;
  defaultFuelEfficiencyKmPerLiter: string;
  settlementDay: string;
  currency: HouseSettings["currency"];
}

export default function SettingsPage() {
  const repository = useMemo(() => getSettingsRepository(), []);
  const loadSettings = useCallback(() => repository.get(), [repository]);
  const { data: settings, error, isLoading, reload } = useAsyncResource(loadSettings);
  const [form, setForm] = useState<SettingsFormState>(toForm(null));
  const [mutationError, setMutationError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setForm(toForm(settings));
    }
  }, [settings]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError(null);

    const input: HouseSettings = {
      ...(settings ?? getDefaultSettings()),
      houseName: form.houseName.trim() || "같이살림",
      defaultFuelPricePerLiter: Number(form.defaultFuelPricePerLiter) || 0,
      defaultFuelEfficiencyKmPerLiter: Number(form.defaultFuelEfficiencyKmPerLiter) || 12,
      settlementDay: clamp(Number(form.settlementDay), 1, 31),
      currency: form.currency
    };

    try {
      if (settings) {
        await repository.update("current", input);
      } else {
        await repository.create(input);
      }
      await reload();
    } catch (caught) {
      setMutationError(caught instanceof Error ? caught.message : "설정을 저장하지 못했습니다.");
    }
  }

  function resetForm() {
    setForm(toForm(settings));
  }

  return (
    <>
      <PageHeader title="설정" description="집 이름, 정산일, 차량비 기본값을 관리합니다." />

      {mutationError ? (
        <div className="mb-4">
          <ErrorState message={mutationError} />
        </div>
      ) : null}
      {isLoading ? <LoadingState label="설정을 불러오는 중입니다." /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!isLoading && !error && !settings ? (
        <div className="mb-4">
          <EmptyState label="아직 집 설정이 없습니다. 값을 입력해 저장하세요." />
        </div>
      ) : null}

      {!isLoading && !error ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">집 이름</span>
              <input
                className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
                value={form.houseName}
                onChange={(event) => setForm({ ...form, houseName: event.target.value })}
                required
              />
            </label>
          </Card>

          <Card>
            <p className="text-sm font-semibold text-slate-500">현재 정산 기준</p>
            <p className="mt-1 text-xl font-black text-ink">{currentMonthLabel}</p>
          </Card>

          <Card>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="정산일" min="1" max="31" value={form.settlementDay} onChange={(settlementDay) => setForm({ ...form, settlementDay })} />
              <NumberInput label="기본 유가" min="0" value={form.defaultFuelPricePerLiter} onChange={(defaultFuelPricePerLiter) => setForm({ ...form, defaultFuelPricePerLiter })} />
            </div>
          </Card>

          <Card>
            <NumberInput
              label="기본 연비"
              min="1"
              step="0.1"
              value={form.defaultFuelEfficiencyKmPerLiter}
              onChange={(defaultFuelEfficiencyKmPerLiter) => setForm({ ...form, defaultFuelEfficiencyKmPerLiter })}
            />
          </Card>

          <Card>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">통화</span>
              <select
                className="mt-1 min-h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base"
                value={form.currency}
                onChange={(event) => setForm({ ...form, currency: event.target.value as HouseSettings["currency"] })}
              >
                <option value="KRW">KRW</option>
              </select>
            </label>
          </Card>

          <MobileFormActions submitLabel="설정 저장" onCancel={resetForm} />
        </form>
      ) : null}
    </>
  );
}

function NumberInput({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: string;
  min: string;
  max?: string;
  step?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        className="mt-1 min-h-11 w-full rounded-md border border-slate-200 px-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function toForm(settings: HouseSettings | null): SettingsFormState {
  return {
    houseName: settings?.houseName ?? "같이살림",
    defaultFuelPricePerLiter: String(settings?.defaultFuelPricePerLiter ?? 1800),
    defaultFuelEfficiencyKmPerLiter: String(settings?.defaultFuelEfficiencyKmPerLiter ?? 12),
    settlementDay: String(settings?.settlementDay ?? 25),
    currency: settings?.currency ?? "KRW"
  };
}

function getDefaultSettings(): HouseSettings {
  return {
    houseName: "같이살림",
    defaultFuelPricePerLiter: 1800,
    defaultFuelEfficiencyKmPerLiter: 12,
    settlementDay: 25,
    choreWeekStartsOn: 1,
    defaultPenaltyAmount: 0,
    currency: "KRW"
  };
}

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
