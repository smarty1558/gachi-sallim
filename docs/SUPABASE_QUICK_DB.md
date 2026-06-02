# Supabase 빠른 DB 연결

이 문서는 로그인 없이 4명이 바로 쓰는 빠른 DB 버전 기준이다. 보안이 강한 구조는 아니지만, 실제 입력한 비용/차량/설정 데이터가 Supabase에 저장된다.

## 1. Supabase 프로젝트 만들기

1. Supabase에서 새 프로젝트를 만든다.
2. Project Settings > API에서 아래 값을 확인한다.
   - Project URL
   - anon public key

## 2. 테이블 만들기

Supabase > SQL Editor에서 `supabase/schema.sql` 내용을 붙여넣고 실행한다.

이 SQL은 현재 앱에서 쓰는 테이블을 만든다.

- `houses`
- `house_members`
- `expenses`
- `expense_participants`
- `car_trips`
- `car_trip_passengers`
- `house_settings`
- `settlement_payments`

빠른 DB 버전이라 Row Level Security는 꺼져 있다. 4명 내부용으로 먼저 쓰고, 나중에 로그인 기능을 붙일 때 RLS를 다시 켜는 방식이다.

## 3. 초기 데이터 넣기

Supabase > SQL Editor에서 `supabase/seed.sql` 내용을 붙여넣고 실행한다.

초기 집 ID는 아래 값으로 고정되어 있다.

```text
00000000-0000-0000-0000-000000000001
```

초기 멤버는 `민수`, `지윤`, `서준`, `하린` 네 명이다. 앱의 멤버 화면에서 이름과 계좌 정보는 나중에 수정하면 된다.

## 4. Cloudflare Pages 환경변수 넣기

Cloudflare Pages > 프로젝트 > Settings > Variables and Secrets에 아래 값을 넣는다.

```text
NEXT_PUBLIC_SUPABASE_URL=Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=Supabase anon public key
NEXT_PUBLIC_HOUSE_ID=00000000-0000-0000-0000-000000000001
```

저장 후 다시 배포한다.

## 5. 데이터가 덮어씌워지는 경우

커밋, 푸시, 재배포만으로 Supabase 데이터는 덮어씌워지지 않는다.

데이터가 바뀌는 경우는 앱에서 직접 수정하거나, Supabase SQL Editor에서 `seed.sql`을 다시 실행하는 경우다.

