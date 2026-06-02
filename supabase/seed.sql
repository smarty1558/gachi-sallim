insert into public.houses (id, name)
values ('00000000-0000-0000-0000-000000000001', '같이살림 하우스')
on conflict (id) do update set name = excluded.name;

update public.house_members
set is_active = false
where house_id = '00000000-0000-0000-0000-000000000001'
  and id not in (
    '00000000-0000-0000-0000-000000000101',
    '00000000-0000-0000-0000-000000000102',
    '00000000-0000-0000-0000-000000000103',
    '00000000-0000-0000-0000-000000000104'
  );

insert into public.house_members (id, house_id, name, color, account_bank, account_number, is_active, created_at)
values
  ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', '조은오', '#16a34a', '', '', true, '2026-01-01T09:00:00+09:00'),
  ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', '박학민', '#2563eb', '', '', true, '2026-01-01T09:00:00+09:00'),
  ('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', '엄지훈', '#f97316', '', '', true, '2026-01-01T09:00:00+09:00'),
  ('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', '김정환', '#9333ea', '', '', true, '2026-01-01T09:00:00+09:00')
on conflict (id) do update set
  name = excluded.name,
  color = excluded.color,
  account_bank = excluded.account_bank,
  account_number = excluded.account_number,
  is_active = excluded.is_active;

insert into public.house_settings (
  house_id,
  default_fuel_price_per_liter,
  default_fuel_efficiency_km_per_liter,
  settlement_day,
  chore_week_starts_on,
  default_penalty_amount,
  currency
)
values (
  '00000000-0000-0000-0000-000000000001',
  1800,
  12,
  25,
  1,
  10000,
  'KRW'
)
on conflict (house_id) do update set
  default_fuel_price_per_liter = excluded.default_fuel_price_per_liter,
  default_fuel_efficiency_km_per_liter = excluded.default_fuel_efficiency_km_per_liter,
  settlement_day = excluded.settlement_day,
  currency = excluded.currency;

insert into public.expenses (id, house_id, date, title, amount, paid_by_member_id, category, memo)
values
  ('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000001', '2026-06-03', '전기요금', 84200, '00000000-0000-0000-0000-000000000101', 'utility', null),
  ('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000001', '2026-06-05', '마트 장보기', 126800, '00000000-0000-0000-0000-000000000103', 'grocery', '쌀, 계란, 세제, 간식')
on conflict (id) do update set
  date = excluded.date,
  title = excluded.title,
  amount = excluded.amount,
  paid_by_member_id = excluded.paid_by_member_id,
  category = excluded.category,
  memo = excluded.memo,
  deleted_at = null;

insert into public.expense_participants (house_id, expense_id, member_id, share_type, amount, ratio)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000101', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000102', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000103', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000104', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000101', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000102', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000103', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000104', 'equal', null, null)
on conflict (expense_id, member_id) do update set
  share_type = excluded.share_type,
  amount = excluded.amount,
  ratio = excluded.ratio;

insert into public.car_trips (
  id,
  house_id,
  date,
  title,
  driver_member_id,
  paid_by_member_id,
  distance_km,
  fuel_price_per_liter,
  fuel_efficiency_km_per_liter,
  parking_fee,
  toll_fee,
  extra_fee,
  memo
)
values (
  '00000000-0000-0000-0000-000000002001',
  '00000000-0000-0000-0000-000000000001',
  '2026-06-07',
  '장보기 차량 이동',
  '00000000-0000-0000-0000-000000000101',
  '00000000-0000-0000-0000-000000000101',
  76,
  1800,
  12,
  4000,
  6200,
  0,
  null
)
on conflict (id) do update set
  date = excluded.date,
  title = excluded.title,
  driver_member_id = excluded.driver_member_id,
  paid_by_member_id = excluded.paid_by_member_id,
  distance_km = excluded.distance_km,
  fuel_price_per_liter = excluded.fuel_price_per_liter,
  fuel_efficiency_km_per_liter = excluded.fuel_efficiency_km_per_liter,
  parking_fee = excluded.parking_fee,
  toll_fee = excluded.toll_fee,
  extra_fee = excluded.extra_fee,
  memo = excluded.memo,
  deleted_at = null;

insert into public.car_trip_passengers (house_id, car_trip_id, member_id, share_type, amount, ratio)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000002001', '00000000-0000-0000-0000-000000000101', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000002001', '00000000-0000-0000-0000-000000000102', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000002001', '00000000-0000-0000-0000-000000000103', 'equal', null, null),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000002001', '00000000-0000-0000-0000-000000000104', 'equal', null, null)
on conflict (car_trip_id, member_id) do update set
  share_type = excluded.share_type,
  amount = excluded.amount,
  ratio = excluded.ratio;

