# 같이살림 변경 이력 정리

## 1. 초기 프로젝트 구조 생성

추가한 기반:

- Next.js App Router 구조
- TypeScript 설정
- Tailwind CSS 설정
- 모바일 우선 기본 레이아웃
- 한국어 UI 방향
- mock data 기반 프론트엔드

주요 파일:

- `package.json`
- `tsconfig.json`
- `tailwind.config.ts`
- `postcss.config.mjs`
- `next.config.mjs`
- `app/layout.tsx`
- `app/globals.css`

## 2. 기본 페이지 8개 생성

생성한 페이지:

- Dashboard: `app/page.tsx`, `app/dashboard/page.tsx`
- Members: `app/members/page.tsx`
- Chores: `app/chores/page.tsx`
- Monthly Schedule: `app/schedule/page.tsx`
- Expenses: `app/expenses/page.tsx`
- Car Trips: `app/car-trips/page.tsx`
- Settlement: `app/settlement/page.tsx`
- Settings: `app/settings/page.tsx`

하단 모바일 내비게이션:

- `components/BottomNavigation.tsx`
- 주요 탭은 홈, 청소, 비용, 차량, 정산으로 구성했다.

## 3. 핵심 TypeScript 데이터 모델 정리

위치: `types/index.ts`

처음 초안 필드였던 `nickname`, `phoneLast4`, `spentAt`, `driverMemberId`, `shareAmount`, `scheduled` 등을 제거하고, Supabase 테이블로 옮기기 쉬운 필드 구조로 바꿨다.

주요 타입:

- `Member`
- `Chore`
- `ChoreAssignment`
- `Expense`
- `ExpenseParticipant`
- `CarTrip`
- `CarTripPassenger`
- `SettlementBalance`
- `SettlementTransfer`
- `HouseSettings`

## 4. Mock Data 작성

위치: `data/mock.ts`

추가한 mock data:

- 4명 멤버
- 8개 청소 항목
- 청소 배정
- 공용비 기록
- 차량 이동 기록
- 정산 balance/transfer 초안
- 집 설정

현재 화면 대부분은 이 mock data를 초기값으로 사용한다.

## 5. 월간 청소 배정 생성기 구현

위치:

- `utils/choreAssignments.ts`
- `utils/choreAssignments.test.ts`

구현한 함수:

- `generateMonthlyChoreAssignments`
- `getMonthWeeks`
- `shouldScheduleChore`
- `getChoreDueDate`
- `selectChoreAssignee`

반영한 규칙:

- 활성 멤버만 사용
- 활성 청소만 사용
- 주간 청소 매주 배정
- 격주 청소 홀수 주차 배정
- 월간 청소 월 1회 배정
- 같은 청소 반복 담당 회피
- 같은 주에 어려운 청소 몰림 완화

## 6. 공용비 정산 계산 구현

위치:

- `utils/settlement.ts`
- `utils/settlement.test.ts`

구현한 함수:

- `calculateExpenseShares`
- `calculateMonthlyBalances`
- `generateSettlementTransfers`
- `getMonthlySpendingTotal`
- `getSpendingByCategory`

반영한 규칙:

- 결제자는 full amount credit
- 참여자는 share만큼 부담
- equal/fixed/ratio split 지원
- 양수 balance는 받을 돈
- 음수 balance는 보낼 돈
- 송금 내역은 실용적인 최소 건수로 생성

## 7. 차량비 계산 및 분할 구현

초기에는 `km당 단가`를 직접 입력하는 구조였다.

이후 사용자의 피드백에 따라 다음 공식으로 변경했다:

```txt
주유비 = 주행거리(km) / 연비(km/L) * L당 단가
총 차량비 = 주유비 + 주차비 + 톨비 + 기타비
```

변경한 타입:

- `CarTrip.ratePerKm` 제거
- `CarTrip.fuelPricePerLiter` 추가
- `CarTrip.fuelEfficiencyKmPerLiter` 추가
- `HouseSettings.defaultCarRatePerKm` 제거
- `HouseSettings.defaultFuelPricePerLiter` 추가
- `HouseSettings.defaultFuelEfficiencyKmPerLiter` 추가

구현한 함수:

- `getCarTripAmount`
- `getCarTripFuelCost`
- `getCarTripCostPerKm`
- `calculateCarTripShares`

현재 기본값:

- L당 단가: `1800`
- 연비: `12km/L`

## 8. 모바일 폼 구현

공통 컴포넌트:

- `components/MobileFormActions.tsx`
- `components/MemberChipSelector.tsx`

반영한 UX:

- 큰 멤버 선택 칩
- numeric keyboard 대응
- 날짜 기본값 오늘
- 카테고리 버튼 선택
- 결제자 기본값
- 비용 참여자 `전체 선택`
- 차량 탑승자 `전체 탑승`
- 모바일 하단 sticky 저장/취소 버튼

구현한 폼:

- 멤버 추가/수정
- 청소 추가/수정
- 공용비 추가/수정
- 차량 기록 추가/수정/삭제
- 설정 수정

## 9. 정산 페이지 개선

위치:

- `app/settlement/page.tsx`
- `components/KakaoSummaryCopy.tsx`

구현한 내용:

- 선택 월 표시
- 총 지출 표시
- 카테고리별 지출 표시
- 멤버별 결제/부담/순잔액 표시
- 송금 안내 표시
- 카톡 공유 문구 생성
- 클립보드 복사 버튼

## 10. 차량비 페이지 개선

위치: `app/car-trips/page.tsx`

구현한 내용:

- 차량 이동 목록
- 월별 필터
- 월 차량비 합계
- 추가 폼
- 수정 폼
- 삭제
- 유가/연비 기반 주유비 계산
- 자동 계산 km당 비용 표시
- 예상 주유비 표시
- 탑승자별 분할 미리보기

## 11. 설정 페이지 개선

위치: `app/settings/page.tsx`

구현한 내용:

- 집 이름
- 정산일
- 기본 L당 단가
- 기본 차량 연비
- 청소 주 시작일
- 미완료 벌금
- 통화

현재 설정 변경은 화면 상태에만 반영된다.

## 12. 테스트/검증 설정

추가한 것:

- Vitest
- `npm test`
- `.eslintrc.json`

현재 확인한 명령:

```powershell
npm test
npm run typecheck
npm run lint
```

최근 확인 결과:

- 테스트 통과
- 타입 검사 통과
- 린트 통과

단, `npm run build`는 현재 Codex 샌드박스에서 Next 내부 worker 생성이 `spawn EPERM`으로 막혀 실패한다. 같은 문제 때문에 일반 `npm run dev`도 샌드박스에서는 막혔다.

## 13. 개발 서버 우회

추가한 파일:

- `scripts/next-dev-inline.cjs`
- `scripts/run-next-inline.cmd`

이유:

- Codex 샌드박스에서 `next dev`가 내부 child process를 생성하지 못해 `spawn EPERM` 발생
- Next 내부 `startServer`를 같은 Node 프로세스에서 호출하는 방식으로 우회

확인:

- `http://localhost:3000`
- `http://localhost:3000/car-trips`

응답 `200` 확인.

## 14. 현재 알려진 미구현/개선 필요 사항

- Supabase 연결 없음
- 화면에서 추가/수정한 값은 새로고침 시 사라짐
- 청소 배정의 상태 변경 UI 없음
- 청소 배정의 메모 수정 UI 없음
- “비 예보로 다음 주 처리” 같은 배정 메모는 mock data 표시만 됨
- 완료 버튼의 실제 상태 변경 저장 미연결
- Settings 변경값이 다른 페이지 기본값에 전역 반영되지는 않음
- 현재 사용자 선택 기능 없음
- 인증 없음
- 실제 배포 build는 샌드박스 밖에서 다시 확인 필요

