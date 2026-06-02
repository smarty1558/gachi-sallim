# 같이살림 프로젝트 구조 정리

## 프로젝트 목적

`같이살림`은 4명이 함께 사는 집에서 청소, 공용비, 차량비, 장보기, 월별 정산을 모바일에서 빠르게 관리하기 위한 Next.js 웹앱이다.

현재는 Supabase 연결 전 단계이며, 모든 화면은 `data/mock.ts`의 mock data와 클라이언트 상태를 사용한다. 실제 저장은 아직 없고, 새로고침하면 화면에서 추가/수정한 값은 초기화된다.

## 기술 스택

- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react 아이콘
- Vitest 단위 테스트
- Supabase-ready 타입/데이터 구조

## 주요 폴더

```txt
app/          페이지 라우트
components/   공통 UI 컴포넌트
data/         mock data
lib/          내비게이션, 조회 헬퍼
types/        핵심 TypeScript 데이터 모델
utils/        계산 로직과 포맷 유틸
scripts/      개발 서버 우회 실행 스크립트
docs/         프로젝트 문서
```

## 페이지별 구현 상태

### Dashboard

위치: `app/page.tsx`, `app/dashboard/page.tsx`

- 이번 달 공용비 합계 표시
- 차량비 합계 표시
- 멤버 아바타 표시
- 다가오는 청소 배정 표시
- 송금 필요 내역 표시
- 멤버, 일정, 설정으로 가는 빠른 링크 표시

### Members

위치: `app/members/page.tsx`

- 멤버 목록 표시
- 멤버 추가 폼
- 멤버 수정 폼
- 이름, 색상, 은행, 계좌번호, 활성 상태 입력
- 멤버별 결제/부담/납부 상태 표시
- 현재는 클라이언트 상태만 사용한다.

### Chores

위치: `app/chores/page.tsx`

- 청소 항목 목록 표시
- 청소 추가/수정 폼
- 청소명, 설명, 반복 주기, 난이도, 기본 마감일, 체크리스트, 사용 여부 입력
- 이번 달 청소 배정 목록 표시
- 현재 배정 상태(`대기`, `완료`, `미완료`, `건너뜀`)와 배정 메모는 표시만 된다.
- 배정별 상태 변경 UI는 아직 없다.

### Monthly Schedule

위치: `app/schedule/page.tsx`

- 연도/월 선택 UI
- `generateMonthlyChoreAssignments`로 생성한 월별 배정표 표시
- 주차별 청소 테이블
- 담당 멤버 배지
- 상태 배지
- 완료 버튼 UI
- 완료 버튼의 실제 상태 변경 저장은 아직 연결하지 않았다.

### Expenses

위치: `app/expenses/page.tsx`

- 공용비 목록 표시
- 비용 추가/수정 폼
- 제목, 날짜, 금액, 카테고리, 결제자, 참여자, 메모 입력
- 카테고리 버튼 선택
- 참여자 큰 칩 선택
- `전체 선택` 버튼
- 균등 분할 미리보기
- 현재는 클라이언트 상태만 사용한다.

### Car Trips

위치: `app/car-trips/page.tsx`

- 차량 이동 목록 표시
- 월별 필터
- 월 차량비 합계
- 차량 기록 추가/수정/삭제
- 운전자, 결제자, 주행거리, L당 단가, 차량 연비, 주차비, 톨비, 기타비, 탑승자, 메모 입력
- `전체 탑승` 버튼
- 탑승자별 분할 미리보기
- 현재 차량비 공식:

```txt
주유비 = 주행거리(km) / 연비(km/L) * L당 단가
총 차량비 = 주유비 + 주차비 + 톨비 + 기타비
```

기본값은 `HouseSettings`의 `defaultFuelPricePerLiter`, `defaultFuelEfficiencyKmPerLiter`를 사용한다.

### Settlement

위치: `app/settlement/page.tsx`

- 선택 월 표시
- 총 지출 표시
- 카테고리별 지출 표시
- 멤버별 결제 금액, 부담 금액, 순잔액 표시
- 최소 송금 내역 표시
- 카카오톡 공유용 정산 문구 생성
- 클립보드 복사 버튼

### Settings

위치: `app/settings/page.tsx`

- 집 이름 수정
- 정산일 수정
- 기본 L당 단가 수정
- 기본 차량 연비 수정
- 청소 주 시작일 선택
- 미완료 벌금 수정
- 통화 표시
- 현재는 클라이언트 상태만 사용한다.

## 핵심 데이터 모델

위치: `types/index.ts`

### Member

- `id`
- `name`
- `color`
- `accountBank`
- `accountNumber`
- `isActive`
- `createdAt`

### Chore

- `id`
- `name`
- `description`
- `frequency`: `weekly | biweekly | monthly | as_needed`
- `difficulty`: `1 | 2 | 3 | 4 | 5`
- `defaultDueDay`
- `isActive`
- `checklist`

### ChoreAssignment

- `id`
- `choreId`
- `memberId`
- `year`
- `month`
- `week`
- `dueDate`
- `status`: `pending | done | missed | skipped`
- `completedAt`
- `note`

### Expense

- `id`
- `date`
- `title`
- `amount`
- `paidBy`
- `category`: `utility | shared_item | grocery | repair | car | etc`
- `memo`
- `participants`

### CarTrip

- `id`
- `date`
- `title`
- `driverId`
- `paidBy`
- `distanceKm`
- `fuelPricePerLiter`
- `fuelEfficiencyKmPerLiter`
- `parkingFee`
- `tollFee`
- `extraFee`
- `passengers`
- `memo`

### HouseSettings

- `houseName`
- `defaultFuelPricePerLiter`
- `defaultFuelEfficiencyKmPerLiter`
- `settlementDay`
- `choreWeekStartsOn`
- `defaultPenaltyAmount`
- `currency`

## 핵심 계산 로직

### 청소 배정 생성

위치: `utils/choreAssignments.ts`

주요 함수:

- `generateMonthlyChoreAssignments`
- `getMonthWeeks`
- `shouldScheduleChore`
- `getChoreDueDate`
- `selectChoreAssignee`

구현 규칙:

- 활성 멤버만 사용
- 활성 청소만 사용
- `as_needed` 청소는 자동 배정 제외
- 주간 청소는 매주 배정
- 격주 청소는 홀수 주차 배정
- 월간 청소는 월 1회 배정
- 같은 청소가 같은 멤버에게 반복되지 않도록 가중치 부여
- 같은 주에 어려운 청소가 한 명에게 몰리지 않도록 주차별 난이도 가중치 부여

### 공용비/차량비 정산

위치: `utils/settlement.ts`

주요 함수:

- `calculateExpenseShares`
- `calculateMonthlyBalances`
- `generateSettlementTransfers`
- `getMonthlySpendingTotal`
- `getSpendingByCategory`
- `getCarTripAmount`
- `getCarTripFuelCost`
- `getCarTripCostPerKm`
- `calculateCarTripShares`

구현 규칙:

- 결제자는 지출 전체 금액만큼 credit을 받는다.
- 참여자는 share만큼 부담한다.
- 균등 분할은 총액을 참여자 수로 나누고, 남는 1원 단위는 앞순서부터 배분한다.
- 고정 분할은 명시 금액을 사용한다.
- 비율 분할은 남은 금액을 ratio 기준으로 배분한다.
- 양수 balance는 받을 돈, 음수 balance는 보낼 돈이다.
- 송금 생성은 큰 채권자/채무자부터 매칭해 실용적인 송금 횟수를 줄인다.

## 공통 UI 컴포넌트

위치: `components/`

- `AppShell`: 전체 앱 레이아웃
- `BottomNavigation`: 모바일 하단 주요 메뉴
- `PageHeader`: 페이지 제목/설명/액션
- `Card`: 기본 카드 컨테이너
- `AmountRow`: 금액 행
- `MemberAvatar`: 멤버 아바타
- `StatusBadge`: 상태 배지
- `MemberChipSelector`: 큰 멤버 선택 칩
- `MobileFormActions`: 모바일 sticky 저장/취소 버튼
- `KakaoSummaryCopy`: 카톡 공유 문구 복사
- `QuickLinkGrid`: 대시보드 보조 링크

## 테스트

위치:

- `utils/choreAssignments.test.ts`
- `utils/settlement.test.ts`

검증 범위:

- 월간 청소 자동 배정
- 활성 멤버/청소 필터링
- 반복 배정 회피
- 난이도 분산
- 공용비 균등/고정/비율 분할
- 월별 balance 계산
- 최소 송금 생성
- 차량비 유가/연비 기반 계산
- 차량비 탑승자 균등 분할

## 개발 서버

일반 명령:

```powershell
npm run dev
```

현재 Codex 샌드박스에서는 Next CLI의 내부 worker 생성이 `spawn EPERM`으로 막혀서, 우회 실행 스크립트를 추가했다.

우회 스크립트:

- `scripts/next-dev-inline.cjs`
- `scripts/run-next-inline.cmd`

현재 인앱 브라우저에서는 `http://localhost:3000` 서버가 응답하는 것을 확인했다.

## 아직 남은 것

- Supabase 연결
- 실제 DB 저장/수정/삭제
- 로그인 또는 현재 사용자 선택
- 청소 배정별 상태 변경 UI
- 청소 배정별 메모 수정 UI
- 완료 시 `completedAt` 저장
- 청소 미완료 벌금 정산 반영
- 월 선택이 실제 쿼리/상태에 완전히 연결되도록 개선
- 폼 입력 검증과 에러 메시지
- toast/undo 같은 피드백
- 배포용 build 검증

