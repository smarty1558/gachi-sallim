create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.houses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.house_members (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  color text not null default '#2563eb',
  account_bank text,
  account_number text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (house_id, user_id)
);

create or replace function public.is_house_member(target_house_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.house_members
    where house_id = target_house_id
      and user_id = auth.uid()
      and is_active = true
  );
$$;

create table public.chores (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  name text not null,
  description text not null default '',
  frequency text not null check (frequency in ('weekly', 'biweekly', 'monthly', 'as_needed')),
  difficulty integer not null check (difficulty between 1 and 5),
  default_due_day integer not null check (default_due_day between 0 and 31),
  is_active boolean not null default true,
  checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chore_assignments (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.houses(id) on delete cascade,
  chore_id uuid not null references public.chores(id) on delete cascade,
  member_id uuid not null references public.house_members(id) on delete cascade,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  week integer not null check (week between 1 and 6),
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'missed', 'skipped')),
  completed_at timestamptz,
  note text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (house_id, chore_id, year, month, week)
);

create table public.expenses (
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

create table public.expense_participants (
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

create table public.car_trips (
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

create table public.car_trip_passengers (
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

create table public.house_settings (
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

create table public.settlement_payments (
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

create index houses_created_by_idx on public.houses(created_by);
create index house_members_house_id_idx on public.house_members(house_id);
create index house_members_user_id_idx on public.house_members(user_id);
create index chores_house_id_idx on public.chores(house_id);
create index chore_assignments_house_id_idx on public.chore_assignments(house_id);
create index chore_assignments_house_year_month_idx on public.chore_assignments(house_id, year, month);
create index chore_assignments_house_due_date_idx on public.chore_assignments(house_id, due_date);
create index chore_assignments_house_deleted_at_idx on public.chore_assignments(house_id, deleted_at);
create index expenses_house_id_idx on public.expenses(house_id);
create index expenses_house_year_month_idx on public.expenses(house_id, year, month);
create index expenses_house_date_idx on public.expenses(house_id, date);
create index expenses_house_deleted_at_idx on public.expenses(house_id, deleted_at);
create index expense_participants_house_id_idx on public.expense_participants(house_id);
create index car_trips_house_id_idx on public.car_trips(house_id);
create index car_trips_house_year_month_idx on public.car_trips(house_id, year, month);
create index car_trips_house_date_idx on public.car_trips(house_id, date);
create index car_trips_house_deleted_at_idx on public.car_trips(house_id, deleted_at);
create index car_trip_passengers_house_id_idx on public.car_trip_passengers(house_id);
create index house_settings_house_id_idx on public.house_settings(house_id);
create index settlement_payments_house_id_idx on public.settlement_payments(house_id);
create index settlement_payments_house_year_month_idx on public.settlement_payments(house_id, year, month);
create index settlement_payments_house_paid_on_idx on public.settlement_payments(house_id, paid_on);

create trigger houses_set_updated_at before update on public.houses for each row execute function public.set_updated_at();
create trigger house_members_set_updated_at before update on public.house_members for each row execute function public.set_updated_at();
create trigger chores_set_updated_at before update on public.chores for each row execute function public.set_updated_at();
create trigger chore_assignments_set_updated_at before update on public.chore_assignments for each row execute function public.set_updated_at();
create trigger expenses_set_updated_at before update on public.expenses for each row execute function public.set_updated_at();
create trigger expense_participants_set_updated_at before update on public.expense_participants for each row execute function public.set_updated_at();
create trigger car_trips_set_updated_at before update on public.car_trips for each row execute function public.set_updated_at();
create trigger car_trip_passengers_set_updated_at before update on public.car_trip_passengers for each row execute function public.set_updated_at();
create trigger house_settings_set_updated_at before update on public.house_settings for each row execute function public.set_updated_at();
create trigger settlement_payments_set_updated_at before update on public.settlement_payments for each row execute function public.set_updated_at();

alter table public.houses enable row level security;
alter table public.house_members enable row level security;
alter table public.chores enable row level security;
alter table public.chore_assignments enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.car_trips enable row level security;
alter table public.car_trip_passengers enable row level security;
alter table public.house_settings enable row level security;
alter table public.settlement_payments enable row level security;

create policy "Members can read their houses" on public.houses
  for select to authenticated
  using (public.is_house_member(id));

create policy "Authenticated users can create houses" on public.houses
  for insert to authenticated
  with check (created_by = auth.uid());

create policy "Members can update their houses" on public.houses
  for update to authenticated
  using (public.is_house_member(id))
  with check (public.is_house_member(id));

create policy "Members can read house members" on public.house_members
  for select to authenticated
  using (user_id = auth.uid() or public.is_house_member(house_id));

create policy "Members can add house members" on public.house_members
  for insert to authenticated
  with check (user_id = auth.uid() or public.is_house_member(house_id));

create policy "Members can update house members" on public.house_members
  for update to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can delete house members" on public.house_members
  for delete to authenticated
  using (public.is_house_member(house_id));

create policy "Members can access chores" on public.chores
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access chore assignments" on public.chore_assignments
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access expenses" on public.expenses
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access expense participants" on public.expense_participants
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access car trips" on public.car_trips
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access car trip passengers" on public.car_trip_passengers
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access house settings" on public.house_settings
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));

create policy "Members can access settlement payments" on public.settlement_payments
  for all to authenticated
  using (public.is_house_member(house_id))
  with check (public.is_house_member(house_id));
