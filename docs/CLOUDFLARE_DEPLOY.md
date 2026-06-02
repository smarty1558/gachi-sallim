# Cloudflare Pages 배포

이 프로젝트는 Next.js 정적 export로 배포한다.

## Cloudflare Pages 설정

- Framework preset: `Next.js`
- Build command: `npm run build`
- Build output directory: `out`
- Node.js version: `20`

## 현재 데이터 모드

Supabase 환경 변수가 없으면 mock data로 동작한다.

Supabase를 연결할 때 Cloudflare Pages 환경 변수에 아래 값을 넣는다.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_HOUSE_ID`

## 로컬 확인

```bash
npm run build
```

빌드가 끝나면 `out/` 폴더가 생성된다. Cloudflare Pages는 이 폴더를 정적 사이트로 배포한다.
