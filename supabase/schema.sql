create extension if not exists pgcrypto;

drop table if exists public.chore_assignments cascade;
drop table if exists public.chores cascade;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.houses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.houses drop column if exists created_by;

create table if not exists public.house_members (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  name text not null,
  color text not null default '#2563eb',
  account_bank text,
  account_number text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  date date not null,
  year integer generated always as (extract(year from date)::integer) stored,
  month integer generated always as (extract(month from date)::integer) stored,
  title text not null,
  amount integer not null check (amount >= 0),
  paid_by_member_id uuid not null references public.house_members(id) on delete restrict,
  category text not null check (category in ('utility', 'shared_item', 'grocery', 'repair', 'car', 'etc')),
  memo text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expense_participants (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.house_members(id) on delete cascade,
  share_type text not null default 'equal' check (share_type in ('equal', 'fixed', 'ratio')),
  amount integer check (amount is null or amount >= 0),
  ratio numeric check (ratio is null or ratio >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (expense_id, member_id)
);

create table if not exists public.car_trips (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  date date not null,
  year integer generated always as (extract(year from date)::integer) stored,
  month integer generated always as (extract(month from date)::integer) stored,
  title text not null,
  driver_member_id uuid not null references public.house_members(id) on delete restrict,
  paid_by_member_id uuid not null references public.house_members(id) on delete restrict,
  distance_km numeric not null check (distance_km >= 0),
  fuel_price_per_liter integer not null check (fuel_price_per_liter >= 0),
  fuel_efficiency_km_per_liter numeric not null check (fuel_efficiency_km_per_liter > 0),
  parking_fee integer not null default 0 check (parking_fee >= 0),
  toll_fee integer not null default 0 check (toll_fee >= 0),
  extra_fee integer not null default 0 check (extra_fee >= 0),
  memo text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.car_trip_passengers (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  car_trip_id uuid not null references public.car_trips(id) on delete cascade,
  member_id uuid not null references public.house_members(id) on delete cascade,
  share_type text not null default 'equal' check (share_type in ('equal', 'fixed', 'ratio')),
  amount integer check (amount is null or amount >= 0),
  ratio numeric check (ratio is null or ratio >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (car_trip_id, member_id)
);

create table if not exists public.house_settings (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null unique references public.houses(id) on delete cascade,
  default_fuel_price_per_liter integer not null default 1800 check (default_fuel_price_per_liter >= 0),
  default_fuel_efficiency_km_per_liter numeric not null default 12 check (default_fuel_efficiency_km_per_liter > 0),
  settlement_day integer not null default 25 check (settlement_day between 1 and 31),
  chore_week_starts_on integer not null default 1 check (chore_week_starts_on between 0 and 6),
  default_penalty_amount integer not null default 10000 check (default_penalty_amount >= 0),
  currency text not null default 'KRW',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settlement_payments (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  from_member_id uuid not null references public.house_members(id) on delete restrict,
  to_member_id uuid not null references public.house_members(id) on delete restrict,
  amount integer not null check (amount >= 0),
  reason text not null default '',
  status text not null default 'unpaid' check (status in ('paid', 'unpaid', 'partial')),
  paid_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists house_members_house_id_idx on public.house_members(house_id);
create index if not exists expenses_house_id_idx on public.expenses(house_id);
create index if not exists expenses_house_year_month_idx on public.expenses(house_id, year, month);
create index if not exists expenses_house_date_idx on public.expenses(house_id, date);
create index if not exists expenses_house_deleted_at_idx on public.expenses(house_id, deleted_at);
create index if not exists expense_participants_house_id_idx on public.expense_participants(house_id);
create index if not exists car_trips_house_id_idx on public.car_trips(house_id);
create index if not exists car_trips_house_year_month_idx on public.car_trips(house_id, year, month);
create index if not exists car_trips_house_date_idx on public.car_trips(house_id, date);
create index if not exists car_trips_house_deleted_at_idx on public.car_trips(house_id, deleted_at);
create index if not exists car_trip_passengers_house_id_idx on public.car_trip_passengers(house_id);
create index if not exists house_settings_house_id_idx on public.house_settings(house_id);
create index if not exists settlement_payments_house_id_idx on public.settlement_payments(house_id);
create index if not exists settlement_payments_house_year_month_idx on public.settlement_payments(house_id, year, month);
create index if not exists settlement_payments_house_paid_on_idx on public.settlement_payments(house_id, paid_on);

drop trigger if exists houses_set_updated_at on public.houses;
create trigger houses_set_updated_at before update on public.houses for each row execute function public.set_updated_at();

drop trigger if exists house_members_set_updated_at on public.house_members;
create trigger house_members_set_updated_at before update on public.house_members for each row execute function public.set_updated_at();

drop trigger if exists expenses_set_updated_at on public.expenses;
create trigger expenses_set_updated_at before update on public.expenses for each row execute function public.set_updated_at();

drop trigger if exists expense_participants_set_updated_at on public.expense_participants;
create trigger expense_participants_set_updated_at before update on public.expense_participants for each row execute function public.set_updated_at();

drop trigger if exists car_trips_set_updated_at on public.car_trips;
create trigger car_trips_set_updated_at before update on public.car_trips for each row execute function public.set_updated_at();

drop trigger if exists car_trip_passengers_set_updated_at on public.car_trip_passengers;
create trigger car_trip_passengers_set_updated_at before update on public.car_trip_passengers for each row execute function public.set_updated_at();

drop trigger if exists house_settings_set_updated_at on public.house_settings;
create trigger house_settings_set_updated_at before update on public.house_settings for each row execute function public.set_updated_at();

drop trigger if exists settlement_payments_set_updated_at on public.settlement_payments;
create trigger settlement_payments_set_updated_at before update on public.settlement_payments for each row execute function public.set_updated_at();

alter table public.houses disable row level security;
alter table public.house_members disable row level security;
alter table public.expenses disable row level security;
alter table public.expense_participants disable row level security;
alter table public.car_trips disable row level security;
alter table public.car_trip_passengers disable row level security;
alter table public.house_settings disable row level security;
alter table public.settlement_payments disable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
