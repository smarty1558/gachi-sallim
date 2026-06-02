insert into public.houses (id, name)
values ('00000000-0000-0000-0000-000000000001', '같이살림 하우스')
on conflict (id) do update set name = excluded.name;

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
  is_active = true;

delete from public.house_members
where house_id = '00000000-0000-0000-0000-000000000001'
  and id not in (
    '00000000-0000-0000-0000-000000000101',
    '00000000-0000-0000-0000-000000000102',
    '00000000-0000-0000-0000-000000000103',
    '00000000-0000-0000-0000-000000000104'
  );
