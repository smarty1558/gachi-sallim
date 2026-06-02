# Cloudflare Pages 배포

같이살림은 Next.js 정적 export로 배포한다. Cloudflare Workers가 아니라 Pages로 연결해야 한다.

## Pages 설정

- Framework preset: `Next.js`
- Build command: `npm run build`
- Build output directory: `out`
- Root directory: `/`
- Node.js version: `20`

Worker 생성 화면에 `Deploy command`가 필수로 나오면 잘못 들어간 것이다. 그 화면에서는 진행하지 말고 Pages의 Git 연결 플로우로 다시 들어간다.

## Supabase 환경변수

Cloudflare Pages의 Settings > Variables and Secrets에 아래 값을 추가한다.

```text
NEXT_PUBLIC_SUPABASE_URL=Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=Supabase anon public key
NEXT_PUBLIC_HOUSE_ID=00000000-0000-0000-0000-000000000001
```

환경변수를 추가하거나 수정한 뒤에는 다시 배포해야 한다. 이 값들은 빌드 시점에 앱에 들어간다.

## 목업 데이터와 실제 DB

환경변수 3개가 모두 없으면 앱은 목업 데이터로 실행된다.

환경변수 3개가 모두 있으면 앱은 Supabase DB를 사용한다. 이 상태에서는 비용, 차량, 멤버, 설정 변경이 DB에 저장되고 커밋이나 재배포만으로 덮어씌워지지 않는다.

단, `supabase/seed.sql`을 Supabase SQL Editor에서 다시 실행하면 시드에 포함된 초기 데이터는 해당 값으로 갱신된다. 실제 운영 시작 후에는 seed를 다시 실행하지 않는 편이 좋다.

## 로컬 확인

```bash
npm run build
```

빌드가 끝나면 `out/` 폴더가 생긴다. Cloudflare Pages는 이 폴더를 정적 사이트로 배포한다.

